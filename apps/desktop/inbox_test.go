package main

import (
	"net/smtp"
	"testing"
)

func TestDelivery(t *testing.T) {
	messages := make(chan Message, 1)
	i := Inbox{address: "127.0.0.1:0", deliver: func(m Message) error { messages <- m; return nil }}
	defer i.Stop()
	addr, err := i.Start()
	if err != nil {
		t.Fatal(err)
	}
	raw := `From: Alice <alice@example.com>
To: Bob <bob@example.com>
Subject: =?UTF-8?Q?Hello_=E2=9C=93?=
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary=test

--test
Content-Type: text/html; charset=utf-8

<b>Hi</b>
--test
Content-Type: application/octet-stream
Content-Disposition: attachment; filename=test.bin
Content-Transfer-Encoding: base64

AP8=
--test--
`
	if err := smtp.SendMail(addr, nil, "alice@example.com", []string{"bob@example.com"}, []byte(raw)); err != nil {
		t.Fatal(err)
	}
	m := <-messages
	if m.Subject != "Hello ✓" || m.Sender[1] != "alice@example.com" || len(m.To) != 1 || m.To[0] != "bob@example.com" || m.HTML != "<b>Hi</b>" || len(m.Attachments) != 1 || m.Attachments[0].Data != "AP8=" {
		t.Fatalf("wrong message: %+v", m)
	}
	for range 10 {
		if err := i.Stop(); err != nil {
			t.Fatal(err)
		}
		if _, err := i.Start(); err != nil {
			t.Fatal(err)
		}
	}
}
func TestMalformed(t *testing.T) {
	raw := "not a message"
	if m := parseMessage([]byte(raw)); m.Text != raw || m.Raw != raw {
		t.Fatalf("lost raw message: %+v", m)
	}
}
