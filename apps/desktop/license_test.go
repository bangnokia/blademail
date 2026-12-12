package main

import (
	"os"
	"path/filepath"
	"runtime"
	"testing"
)

func TestReadLegacyLicense(t *testing.T) {
	home := t.TempDir()
	root := filepath.Join(home, "Library", "Application Support")
	t.Setenv("HOME", home)
	switch runtime.GOOS {
	case "linux":
		root = filepath.Join(home, ".local", "share")
		t.Setenv("XDG_DATA_HOME", root)
	case "windows":
		root = filepath.Join(home, "AppData", "Roaming")
		t.Setenv("AppData", root)
	}
	dir := filepath.Join(root, "com.blademail.app")
	if err := os.MkdirAll(dir, 0700); err != nil {
		t.Fatal(err)
	}
	path := filepath.Join(dir, "license.txt")
	const fixture = `{"license":{"value":"test-only-legacy-license"}}`
	if err := os.WriteFile(path, []byte(fixture), 0600); err != nil {
		t.Fatal(err)
	}
	desktop := Desktop{}
	key, err := desktop.License()
	if err != nil || key != "test-only-legacy-license" {
		t.Fatal("could not read the Tauri license fixture", err)
	}
	b, err := os.ReadFile(path)
	if err != nil || string(b) != fixture {
		t.Fatal("legacy file changed during migration")
	}
}
