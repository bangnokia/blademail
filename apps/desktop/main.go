package main

import (
	"context"
	"log"
	"time"

	"github.com/egoist/mygo"
)

var incoming = mygo.NewEvent[Summary]("incoming")

func main() {
	history := &History{}
	defer history.close()
	mygo.Bind(history)
	inbox := &Inbox{address: "127.0.0.1:1025", deliver: history.receive}
	mygo.Bind(inbox)
	mygo.Bind(&Desktop{})
	mygo.App.WhenReady(func() {
		mygo.NewWindow(mygo.WindowOptions{Title: "Blade Mail", URL: "/", Width: 1100, Height: 760})
		go checkUpdates()
	})
	err := mygo.App.Run()
	inbox.Stop()
	if err != nil {
		log.Fatal(err)
	}
}

func checkUpdates() {
	if !mygo.Updater.Enabled() {
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	update, err := mygo.Updater.Check(ctx)
	if err != nil {
		log.Print(err)
		return
	}
	if update == nil {
		return
	}
	choice, err := mygo.Dialog.Message(mygo.MessageOptions{Message: "Blade Mail " + update.Version + " is available", Detail: update.Notes, Buttons: []string{"Later", "Install and Restart"}})
	if err != nil || choice.Button != 1 {
		return
	}
	if err := update.Install(context.Background(), nil); err != nil {
		mygo.Dialog.Message(mygo.MessageOptions{Message: "Update failed", Detail: err.Error()})
		return
	}
	mygo.App.Relaunch()
}
