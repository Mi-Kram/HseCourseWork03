package main

import (
	"database/sql"
	"errors"
	"fmt"
	"os"
	"strings"
)

func connectToDB() (*sql.DB, error) {
	dsn, err := getDatabaseUrl()
	if err != nil {
		return nil, err
	}

	db, err := sql.Open("pgx", dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to open database driver %w", err)
	}

	if err = db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database %w", err)
	}

	return db, nil
}

func getDatabaseUrl() (string, error) {
	var path string
	if path = os.Getenv("DATABASE_URL_FILE"); path == "" {
		return "", errors.New("DATABASE_URL_FILE is not set")
	}

	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}

	return strings.TrimSpace(string(data)), nil
}
