package main

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"time"

	"github.com/egoist/mygo"
)

type Desktop struct{}

func (*Desktop) SaveAttachment(name, data string) error {
	b, err := base64.StdEncoding.DecodeString(data)
	if err != nil {
		return err
	}
	path, err := mygo.Dialog.Save(mygo.SaveDialogOptions{DefaultPath: filepath.Base(name)})
	if err != nil || path == "" {
		return err
	}
	return os.WriteFile(path, b, 0600)
}

func (*Desktop) Preview(browser, html string) error {
	if browser != "google chrome" && browser != "firefox" {
		return errors.New("unsupported browser")
	}
	f, err := os.CreateTemp("", "blademail-*.html")
	if err != nil {
		return err
	}
	defer time.AfterFunc(5*time.Minute, func() { os.Remove(f.Name()) })
	_, err = f.WriteString(`<meta http-equiv="Content-Security-Policy" content="script-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'">` + html)
	closeErr := f.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	if runtime.GOOS == "darwin" {
		return exec.Command("open", "-a", browser, f.Name()).Run()
	}
	if browser == "google chrome" {
		browser = "google-chrome"
		if runtime.GOOS == "windows" {
			browser = "chrome"
		}
	}
	return exec.Command(browser, f.Name()).Run()
}

func (*Desktop) OpenLink(value string) error {
	u, err := url.Parse(value)
	if err != nil || (u.Scheme != "https" && u.Scheme != "http") || u.Hostname() == "" || u.User != nil {
		return errors.New("invalid web link")
	}
	return mygo.Shell.OpenExternal(u.String())
}

func (*Desktop) CheckLink(url string) bool {
	client := http.Client{Timeout: 5 * time.Second}
	r, err := client.Get(url)
	if err != nil {
		return false
	}
	defer r.Body.Close()
	return r.StatusCode >= 200 && r.StatusCode < 300
}

func post(url string, data map[string]string, out any) error {
	b, err := json.Marshal(data)
	if err != nil {
		return err
	}
	client := http.Client{Timeout: 15 * time.Second}
	r, err := client.Post(url, "application/json", bytes.NewReader(b))
	if err != nil {
		return err
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return fmt.Errorf("request failed: %s", r.Status)
	}
	return json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(out)
}

type Rule struct {
	Score       float64 `json:"score"`
	Description string  `json:"description"`
}
type SpamReport struct {
	Report string  `json:"report"`
	Score  float64 `json:"score"`
	Rules  []Rule  `json:"rules"`
}

func (*Desktop) CheckSpam(raw string) (SpamReport, error) {
	var report SpamReport
	err := post("https://spamcheck.postmarkapp.com/filter", map[string]string{"email": raw, "options": "long"}, &report)
	return report, err
}

// Preserve the store path and JSON envelope used by Tauri's plugin-store.
func licensePath() (string, error) {
	root, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	if runtime.GOOS == "linux" {
		root = os.Getenv("XDG_DATA_HOME")
		if root == "" {
			home, err := os.UserHomeDir()
			if err != nil {
				return "", err
			}
			root = filepath.Join(home, ".local", "share")
		}
	}
	return filepath.Join(root, "com.blademail.app", "license.txt"), nil
}
func (*Desktop) License() (string, error) {
	path, err := licensePath()
	if err != nil {
		return "", err
	}
	b, err := os.ReadFile(path)
	if os.IsNotExist(err) {
		return "", nil
	}
	if err != nil {
		return "", err
	}
	var store struct{ License struct{ Value string } }
	err = json.Unmarshal(b, &store)
	return store.License.Value, err
}
func (*Desktop) Verify(key string, save bool) (bool, error) {
	var result struct {
		Valid bool `json:"is_valid"`
	}
	err := post("https://lab.daudau.cc/api/apps/blade-mail/licenses/verify", map[string]string{"license_key": key}, &result)
	if err != nil || !result.Valid || !save {
		return result.Valid, err
	}
	path, err := licensePath()
	if err != nil {
		return false, err
	}
	if err = os.MkdirAll(filepath.Dir(path), 0700); err != nil {
		return false, err
	}
	b, _ := json.Marshal(map[string]map[string]string{"license": {"value": key}})
	return true, os.WriteFile(path, b, 0600)
}
