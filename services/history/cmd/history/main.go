package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
)

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	// Handle graceful shutdown
	sigChan := make(chan os.Signal, 1)
	signal.Notify(sigChan, os.Interrupt, syscall.SIGTERM)

	go func() {
		<-sigChan
		log.Println("Shutting down history service...")
		cancel()
	}()

	// TODO: Initialize history service
	log.Println("History service starting...")

	// Wait for context cancellation
	<-ctx.Done()
	log.Println("History service stopped")
}
