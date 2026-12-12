package main

import (
	"database/sql"
	"encoding/json"
	"errors"
	"log"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/egoist/mygo"
	_ "github.com/ncruces/go-sqlite3/driver"
)

// List and the incoming event only carry metadata. MIME bodies stay on disk
// until the user opens a message, including after restarting the app.
type Summary struct {
	ID       string    `json:"id"`
	Received int64     `json:"received"`
	IsOpen   bool      `json:"isOpen"`
	Subject  string    `json:"subject"`
	Sender   [2]string `json:"sender"`
	To       []string  `json:"to"`
	CC       []string  `json:"cc"`
	Excerpt  string    `json:"excerpt"`
	Files    []string  `json:"files"`
	Project  string    `json:"project"`
}

type History struct {
	mu  sync.Mutex
	db  *sql.DB
	dir string
}

func (h *History) database() (*sql.DB, error) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.db != nil {
		return h.db, nil
	}
	if h.dir == "" {
		dir, err := mygo.App.Path(mygo.PathUserData)
		if err != nil {
			return nil, err
		}
		h.dir = dir
	}
	if err := os.MkdirAll(h.dir, 0700); err != nil {
		return nil, err
	}
	path := filepath.Join(h.dir, "inbox.sqlite3")
	f, err := os.OpenFile(path, os.O_CREATE|os.O_RDWR, 0600)
	if err != nil {
		return nil, err
	}
	f.Close()
	db, err := sql.Open("sqlite3", path)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1)
	if _, err = db.Exec(`CREATE TABLE IF NOT EXISTS mail (
 id INTEGER PRIMARY KEY AUTOINCREMENT, summary TEXT NOT NULL, raw BLOB NOT NULL, opened INTEGER NOT NULL DEFAULT 0
 )`); err != nil {
		db.Close()
		return nil, err
	}
	h.db = db
	return db, nil
}

func (h *History) close() {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.db != nil {
		h.db.Close()
		h.db = nil
	}
}
func (h *History) insert(m Message) (Summary, error) {
	var s Summary
	db, err := h.database()
	if err != nil {
		return s, err
	}
	excerpt := m.Text
	if len(excerpt) > 512 {
		excerpt = excerpt[:512]
	}
	excerpt = strings.Join(strings.Fields(excerpt), " ")
	if chars := []rune(excerpt); len(chars) > 120 {
		excerpt = string(chars[:120]) + "…"
	}
	s = Summary{Received: time.Now().UnixMilli(), Subject: m.Subject, Sender: m.Sender, To: m.To, CC: m.CC, Files: []string{}, Excerpt: excerpt, Project: m.Project}
	for _, a := range m.Attachments {
		s.Files = append(s.Files, a.Filename)
	}
	data, err := json.Marshal(s)
	if err != nil {
		return s, err
	}
	result, err := db.Exec("INSERT INTO mail(summary,raw) VALUES(?,?)", string(data), []byte(m.Raw))
	if err != nil {
		return s, err
	}
	id, err := result.LastInsertId()
	s.ID = strconv.FormatInt(id, 10)
	return s, err
}
func (h *History) receive(m Message) error {
	s, err := h.insert(m)
	if err != nil {
		log.Print(err)
		return errors.New("cannot save message")
	}
	// A UI refresh must not cause an SMTP retry after a successful commit.
	if err := incoming.Broadcast(s); err != nil {
		log.Print(err)
	}
	return nil
}
func (h *History) List() ([]Summary, error) {
	db, err := h.database()
	if err != nil {
		return nil, err
	}
	rows, err := db.Query("SELECT id,summary,opened FROM mail ORDER BY id DESC")
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	result := []Summary{}
	for rows.Next() {
		var s Summary
		var data []byte
		var id string
		var opened bool
		if err := rows.Scan(&id, &data, &opened); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(data, &s); err != nil {
			return nil, err
		}
		s.ID = id
		s.IsOpen = opened
		result = append(result, s)
	}
	return result, rows.Err()
}
func (h *History) Read(id string) (Message, error) {
	db, err := h.database()
	if err != nil {
		return Message{}, err
	}
	var data []byte
	if err := db.QueryRow("SELECT raw FROM mail WHERE id=?", id).Scan(&data); err != nil {
		return Message{}, err
	}
	if _, err := db.Exec("UPDATE mail SET opened=1 WHERE id=?", id); err != nil {
		return Message{}, err
	}
	return parseMessage(data), nil
}
func (h *History) Delete(id string) error {
	db, err := h.database()
	if err != nil {
		return err
	}
	_, err = db.Exec("DELETE FROM mail WHERE id=?", id)
	return err
}

// Keep deliveries that arrived while the confirmation dialog was open.
func (h *History) ClearThrough(id string) error {
	if _, err := strconv.ParseUint(id, 10, 63); err != nil {
		return err
	}
	db, err := h.database()
	if err != nil {
		return err
	}
	_, err = db.Exec("DELETE FROM mail WHERE id<=?", id)
	return err
}
