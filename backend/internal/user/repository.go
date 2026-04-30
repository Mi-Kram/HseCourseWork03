package user

import (
	"VuzLms/internal/common"
	"context"
	"database/sql"
	"errors"
	"fmt"
	"log/slog"
)

type userRepository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) UserRepository {
	return &userRepository{
		db: db,
	}
}

func (r userRepository) GetUserById(userID string) (*User, error) {
	row := r.db.QueryRow(`
		SELECT id, username, firstname, lastname, platoon, department, password_hash
		FROM users
		WHERE id = $1
	`, userID)

	result := &User{}
	if err := row.Scan(
		&result.ID, &result.Username, &result.Firstname, &result.Lastname,
		&result.Platoon, &result.Department, &result.PasswordHash,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, common.ErrNotFound
		}
		slog.Error("failed to query user", "userID", userID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return result, nil
}

func (r userRepository) GetUserRolesById(userID string) ([]string, error) {
	rows, err := r.db.Query(`
		SELECT role FROM users_roles
		WHERE user_id = $1;
	`, userID)
	if err != nil {
		slog.Error("failed to query roles", "userID", userID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	roles := []string{}
	for rows.Next() {
		var role string
		if err = rows.Scan(&role); err != nil {
			slog.Error("failed to scan roles", "userID", userID, "error", err.Error())
			return nil, common.ErrInternalServerError.WithError(err)
		}
		roles = append(roles, role)
	}

	if rows.Err() != nil {
		slog.Error("failed to query roles", "userID", userID, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return roles, nil
}

func (r userRepository) GetUsersByRole(role string) ([]User, error) {
	var users = []User{}

	rows, err := r.db.Query(`
		SELECT id, username, firstname, lastname, platoon, department, password_hash FROM users
		WHERE id IN (
			SELECT user_id FROM users_roles
			WHERE role = $1
		)
	`, role)
	if err != nil {
		slog.Error("failed to query users by role", "role", role, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	for rows.Next() {
		user := User{}
		if err = rows.Scan(&user.ID, &user.Username, &user.Firstname, &user.Lastname,
			&user.Platoon, &user.Department, &user.PasswordHash); err != nil {
			slog.Error("failed to scan user with role", "role", role, "error", err.Error())
			return nil, common.ErrInternalServerError.WithError(err)
		}
		users = append(users, user)
	}

	if err = rows.Err(); err != nil {
		slog.Error("failed to query users by role", "role", role, "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return users, nil
}

func (r userRepository) CreateUser(user *User, roles []string) error {
	// Initialize transaction
	ctx := context.Background()
	tx, err := r.db.BeginTx(ctx, nil)
	if err != nil {
		slog.Error("failed to create transaction", "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}
	defer tx.Rollback()

	// Create user entity
	row := tx.QueryRow(`
		INSERT INTO users(username, firstname, lastname, platoon, department, password_hash)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id
	`, user.Username, user.Firstname, user.Lastname,
		user.Platoon, user.Department, user.PasswordHash)

	var userID string
	if err = row.Scan(&userID); err != nil {
		slog.Error("failed to create user", "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	// Add roles if they exist
	if len(roles) != 0 {
		query := `INSERT INTO users_roles(user_id, role) VALUES ($1, $2)`
		args := make([]any, len(roles)*2)
		args[0], args[1] = userID, roles[0]

		for i := 1; i < len(roles); i++ {
			query += fmt.Sprintf(", ($%d, $%d)", i*2+1, i*2+2)
			args[i*2], args[i*2+1] = userID, roles[i]
		}

		_, err := tx.ExecContext(ctx, query, args...)
		if err != nil {
			slog.Error("failed to bind roles", "userID", userID, "roles", roles, "error", err.Error())
			return common.ErrInternalServerError.WithError(err)
		}
	}

	// Commit transaction
	if err = tx.Commit(); err != nil {
		slog.Error("failed to commit transaction", "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	user.ID = userID
	return nil
}

func (r userRepository) UpdateUser(user *User) error {
	_, err := r.db.Exec(`
		UPDATE users
		SET
			username = $1,
			firstname = $2,
			lastname = $3,
			platoon = $4,
			department = $5,
			password_hash = $6
		WHERE id = $7
	`, user.Username, user.Firstname, user.Lastname,
		user.Platoon, user.Department, user.PasswordHash, user.ID)

	if err != nil {
		slog.Error("failed to update user", "user_id", user.ID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}

func (r userRepository) DeleteUser(userID string) error {
	_, err := r.db.Exec(`
		DELETE FROM users
		WHERE id = $1
	`, userID)

	if err != nil {
		slog.Error("failed to delete user", "user_id", userID, "error", err.Error())
		return common.ErrInternalServerError.WithError(err)
	}

	return nil
}
