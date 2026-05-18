package main

import (
	"database/sql"
	"encoding/json"
	"os"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

type seedAdminConfig struct {
	Username  string `json:"username"`
	Password  string `json:"password"`
	Firstname string `json:"firstname"`
	Lastname  string `json:"lastname"`
}

func readSeedAdminConfig() seedAdminConfig {
	var res seedAdminConfig

	dataPath := os.Getenv("ADMIN_FILE")
	if dataPath == "" {
		return res
	}

	data, err := os.ReadFile(dataPath)
	if err != nil {
		return res
	}

	if err = json.Unmarshal([]byte(data), &res); err != nil {
		return res
	}

	res.Username = strings.TrimSpace(res.Username)
	res.Password = strings.TrimSpace(res.Password)
	res.Firstname = strings.TrimSpace(res.Firstname)
	res.Lastname = strings.TrimSpace(res.Lastname)
	return res
}

func sqlString(s string) any {
	if s == "" {
		return nil
	}
	return s
}

func equals(s string, sPtr *string) bool {
	if sPtr == nil {
		return s == ""
	}
	return s == *sPtr
}

func seedAdmin(db *sql.DB, cfg seedAdminConfig) error {
	// hash password
	hashedPasswordBytes, err := bcrypt.GenerateFromPassword([]byte(cfg.Password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	hashedPassword := string(hashedPasswordBytes)

	tx, err := db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// create admin user
	var adminUserID string
	err = tx.QueryRow(`
		INSERT INTO users(username, password_hash, firstname, lastname)
		VALUES ($1, $2, $3, $4)
		ON CONFLICT (username)
		WHERE username IS NOT NULL
		DO UPDATE SET
			password_hash = EXCLUDED.password_hash,
			firstname     = EXCLUDED.firstname,
			lastname      = EXCLUDED.lastname
		RETURNING id
	`, cfg.Username, hashedPassword, sqlString(cfg.Firstname), sqlString(cfg.Lastname)).Scan(&adminUserID)

	if err != nil {
		return err
	}

	// bind admin role
	_, err = tx.Exec(`
		INSERT INTO users_roles(user_id, role)
		VALUES ($1, 'admin')
		ON CONFLICT DO NOTHING
	`, adminUserID)

	if err != nil {
		return err
	}

	return tx.Commit()
}
