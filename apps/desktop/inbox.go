package main

import (
	"bytes"
	"encoding/base64"
	"errors"
	"io"
	"log"
	"net"
	client "net/smtp"
	"strconv"
	"sync"
	"time"

	"github.com/emersion/go-smtp"
	"github.com/jhillyerd/enmime"
)

type Inbox struct {
	mu       sync.Mutex
	server   *smtp.Server
	listener net.Listener
	address  string
	deliver  func(Message) error
}

func (i *Inbox) Start() (string, error) {
	i.mu.Lock()
	defer i.mu.Unlock()
	return i.listen(i.address)
}

func (i *Inbox) SetPort(port int) (string, error) {
	if port < 1024 || port > 65535 {
		return "", errors.New("choose a port from 1024 to 65535")
	}
	i.mu.Lock()
	defer i.mu.Unlock()
	return i.listen(net.JoinHostPort("127.0.0.1", strconv.Itoa(port)))
}

func (i *Inbox) listen(address string) (string, error) {
	if i.server != nil && i.address == address {
		return i.address, nil
	}
	// Bind first so a conflicting port never kills the existing listener.
	listener, err := net.Listen("tcp", address)
	if err != nil {
		return "", err
	}
	if i.server != nil {
		i.server.Close()
		i.listener.Close()
	}
	server := smtp.NewServer(smtp.BackendFunc(func(*smtp.Conn) (smtp.Session, error) { return &session{deliver: i.deliver}, nil }))
	server.Domain = "localhost"
	server.MaxMessageBytes = 25 << 20
	server.ReadTimeout = time.Minute
	server.WriteTimeout = time.Minute
	i.address = listener.Addr().String()
	i.server = server
	i.listener = listener
	go func() {
		if err := server.Serve(listener); err != nil {
			log.Print(err)
		}
		i.mu.Lock()
		defer i.mu.Unlock()
		if i.server == server {
			i.server = nil
		}
	}()
	return i.address, nil
}

func (i *Inbox) Stop() error {
	i.mu.Lock()
	defer i.mu.Unlock()
	if i.server == nil {
		return nil
	}
	server := i.server
	i.server = nil
	// Stop may run before Serve registers its listener with go-smtp.
	defer i.listener.Close()
	return server.Close()
}

func (i *Inbox) SendTest() error {
	i.mu.Lock()
	defer i.mu.Unlock()
	if i.server == nil {
		return smtp.ErrServerClosed
	}
	const sample = `From: Blade Mail <hello@blademail.test>
To: developer@example.test
Subject: Your first test email
X-Blade-Project: Sandbox
MIME-Version: 1.0
Content-Type: text/html; charset=utf-8

<body style="font:16px/1.6 system-ui;color:#202331;margin:0;padding:8%;background:#fff">
<strong style="color:#4f65e8">Blade Mail</strong>
<h1>You're connected.</h1>
<p>This message traveled through your local SMTP server. It was never sent to a real inbox.</p>
<p>Your verification code is <strong>482951</strong>.</p>
<p>Try the preview sizes above or inspect the headers to see how it arrived.</p>
</body>`
	return client.SendMail(i.address, nil, "hello@blademail.test", []string{"developer@example.test"}, []byte(sample))
}

type session struct{ deliver func(Message) error }

func (*session) Mail(string, *smtp.MailOptions) error { return nil }
func (*session) Rcpt(string, *smtp.RcptOptions) error { return nil }
func (*session) Reset()                               {}
func (*session) Logout() error                        { return nil }
func (s *session) Data(r io.Reader) error {
	data, err := io.ReadAll(r)
	if err != nil {
		return err
	}
	return s.deliver(parseMessage(data))
}

type Message struct {
	Project     string       `json:"project"`
	Raw         string       `json:"raw"`
	Subject     string       `json:"subject"`
	Sender      [2]string    `json:"sender"`
	From        [][2]string  `json:"from"`
	To          []string     `json:"to"`
	CC          []string     `json:"cc"`
	HTML        string       `json:"html"`
	Text        string       `json:"text"`
	Attachments []Attachment `json:"attachments"`
}
type Attachment struct {
	Filename    string `json:"filename"`
	ContentType string `json:"content_type"`
	Data        string `json:"data"`
}

func parseMessage(data []byte) Message {
	m := Message{Raw: string(data), From: [][2]string{}, To: []string{}, CC: []string{}, Attachments: []Attachment{}}
	e, err := enmime.ReadEnvelope(bytes.NewReader(data))
	if err != nil {
		m.Text = m.Raw
		return m
	}
	m.Subject = e.GetHeader("Subject")
	m.Project = e.GetHeader("X-Blade-Project")
	m.HTML = e.HTML
	m.Text = e.Text
	from, _ := e.AddressList("From")
	for _, a := range from {
		m.From = append(m.From, [2]string{a.Name, a.Address})
	}
	if sender, _ := e.AddressList("Sender"); len(sender) > 0 {
		m.Sender = [2]string{sender[0].Name, sender[0].Address}
	} else if len(m.From) > 0 {
		m.Sender = m.From[0]
	}
	for key, out := range map[string]*[]string{"To": &m.To, "Cc": &m.CC} {
		addresses, _ := e.AddressList(key)
		for _, a := range addresses {
			*out = append(*out, a.Address)
		}
	}
	for _, p := range e.Attachments {
		m.Attachments = append(m.Attachments, Attachment{p.FileName, p.ContentType, base64.StdEncoding.EncodeToString(p.Content)})
	}
	return m
}
