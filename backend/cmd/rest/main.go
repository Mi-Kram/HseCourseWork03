package main

import (
	"VuzLms/cmd/rest/setup"
	"context"
	"os"
	"os/signal"
	"syscall"
)

func main() {
	app := setup.SetupApplication()
	defer app.Close()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	app.BuildServer().Run(ctx)
}
