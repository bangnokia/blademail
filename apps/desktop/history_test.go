package main

import (
	"net"
	"strings"
	"testing"
)

func TestHistory(t *testing.T) {
	h := &History{dir: t.TempDir()}
	defer h.close()
	m := parseMessage([]byte("Subject: First\r\nX-Blade-Project: Checkout\r\n\r\nHello world"))
	first, err := h.insert(m)
	if err != nil {
		t.Fatal(err)
	}
	if first.Project != "Checkout" || !strings.Contains(first.Excerpt, "Hello world") {
		t.Fatalf("%+v", first)
	}
	h.close()
	opened, err := h.Read(first.ID)
	if err != nil || opened.Raw != m.Raw {
		t.Fatalf("%+v %v", opened, err)
	}
	second, err := h.insert(m)
	if err != nil {
		t.Fatal(err)
	}
	h.close()
	rows, err := h.List()
	if err != nil || len(rows) != 2 || rows[0].ID != second.ID || rows[0].IsOpen || !rows[1].IsOpen {
		t.Fatalf("%+v %v", rows, err)
	}
	if err = h.ClearThrough(first.ID); err != nil {
		t.Fatal(err)
	}
	if _, err = h.Read(first.ID); err == nil {
		t.Fatal("cleared mail remained")
	}
	if _, err = h.Read(second.ID); err != nil {
		t.Fatal(err)
	}
	if err = h.Delete(second.ID); err != nil {
		t.Fatal(err)
	}
	rows, err = h.List()
	if err != nil || len(rows) != 0 {
		t.Fatalf("%+v %v", rows, err)
	}
}

func TestPortConflictKeepsInboxRunning(t *testing.T) {
	busy, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer busy.Close()
	inbox := Inbox{address: "127.0.0.1:0", deliver: func(Message) error { return nil }}
	if _, err = inbox.Start(); err != nil {
		t.Fatal(err)
	}
	defer inbox.Stop()
	if _, err = inbox.SetPort(80); err == nil {
		t.Fatal("accepted a privileged port")
	}
	if _, err = inbox.SetPort(busy.Addr().(*net.TCPAddr).Port); err == nil {
		t.Fatal("accepted a busy port")
	}
	if err = inbox.SendTest(); err != nil {
		t.Fatal(err)
	}
}

func TestSampleSMTP(t *testing.T) {
	inbox := Inbox{address: "127.0.0.1:0", deliver: func(m Message) error {
		if m.Subject != "Your first test email" || !strings.Contains(m.HTML, "482951") {
			t.Errorf("invalid sample: %s", m.Subject)
		}
		return nil
	}}
	if _, err := inbox.Start(); err != nil {
		t.Fatal(err)
	}
	defer inbox.Stop()
	if err := inbox.SendTest(); err != nil {
		t.Fatal(err)
	}
}
