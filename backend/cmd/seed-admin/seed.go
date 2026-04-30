package main

import (
	"database/sql"
	"fmt"
	"os"
	"strings"

	"golang.org/x/crypto/bcrypt"
)

type seedAdminConfig struct {
	Username  string
	Password  string
	Firstname string
	Lastname  string
}

func readSeedAdminConfig() seedAdminConfig {
	return seedAdminConfig{
		Username:  trimEnvVar("ADMIN_USERNAME"),
		Password:  getAdminPassword(),
		Firstname: trimEnvVar("ADMIN_FIRSTNAME"),
		Lastname:  trimEnvVar("ADMIN_LASTNAME"),
	}
}

func getAdminPassword() string {
	// get path to the file with a password
	if path := os.Getenv("ADMIN_PASSWORD_FILE"); path != "" {
		data, err := os.ReadFile(path)
		if err != nil {
			fmt.Println(err)
			return ""
		}

		return strings.TrimSpace(string(data))
	}

	// get password from the environment variable
	return trimEnvVar("ADMIN_PASSWORD")
}

func trimEnvVar(env string) string {
	return strings.TrimSpace(os.Getenv(env))
}

func sqlString(s string) any {
	if s == "" {
		return nil
	}
	return s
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
