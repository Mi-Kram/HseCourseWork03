package main

import (
	"database/sql"
	"fmt"
	"os"

	"golang.org/x/crypto/bcrypt"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func main() {
	cfg := readSeedAdminConfig()

	if cfg.Username == "" {
		fmt.Println("admin username not set")
		return
	}
	if cfg.Password == "" {
		fmt.Println("admin password not set")
		return
	}

	db, err := connectToDB()
	if err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
	defer db.Close()

	// read password_hash by user with specific username
	var dbPasswordHash string
	var fname, lname *string
	row := db.QueryRow(`SELECT password_hash, firstname, lastname FROM users WHERE username = $1`, cfg.Username)
	err = row.Scan(&dbPasswordHash, &fname, &lname)

	if err == nil { // admin already exists
		if err = bcrypt.CompareHashAndPassword([]byte(dbPasswordHash), []byte(cfg.Password)); err == nil &&
			equals(cfg.Firstname, fname) && equals(cfg.Lastname, lname) {
			fmt.Printf("User %s already exists and credentials are same\n", cfg.Username)
			return
		}
	} else if err != sql.ErrNoRows { // if internal error
		fmt.Println(err)
		os.Exit(1)
	}

	if err = seedAdmin(db, cfg); err != nil {
		fmt.Println(err)
		os.Exit(1)
	} else {
		fmt.Println("Seeded admin user:", cfg.Username)
	}
}
