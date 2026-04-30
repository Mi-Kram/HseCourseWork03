package auth

import (
	"VuzLms/internal/common"
	"VuzLms/internal/user"
	"database/sql"
	"errors"
	"log/slog"
	"strconv"
	"strings"
)

type authRepository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) AuthRepository {
	return &authRepository{
		db: db,
	}
}

func (r authRepository) GetUserByUsernameLogin(dto UsernameLogin) (*user.User, error) {
	return readUserRow(r.db.QueryRow(`
		SELECT id, username, firstname, lastname, platoon, department, password_hash
		FROM users
		WHERE username = $1
	`, dto.Username))
}

func (r authRepository) GetUserByFirstLastNameLogin(dto FirstLastNameLogin) (*user.User, error) {
	query := strings.Builder{}
	query.Grow(200)
	query.WriteString(`
		SELECT id, username, firstname, lastname, platoon, department, password_hash
		FROM users
		WHERE firstname = $1 AND lastname = $2`)

	args, argIdx := make([]any, 2, 4), 3
	args[0], args[1] = dto.Firstname, dto.Lastname

	if dto.Platoon == nil {
		query.WriteString(` AND platoon IS NULL`)
	} else {
		query.WriteString(` AND platoon = $`)
		query.WriteString(strconv.Itoa(argIdx))
		args = append(args, *dto.Platoon)
		argIdx++
	}

	if dto.Department == nil {
		query.WriteString(` AND department IS NULL`)
	} else {
		query.WriteString(` AND department = $`)
		query.WriteString(strconv.Itoa(argIdx))
		args = append(args, *dto.Department)
	}

	return readUserRow(r.db.QueryRow(query.String(), args...))
}

func readUserRow(row *sql.Row) (*user.User, error) {
	result := &user.User{}

	if err := row.Scan(
		&result.ID, &result.Username, &result.Firstname, &result.Lastname,
		&result.Platoon, &result.Department, &result.PasswordHash,
	); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, common.ErrNotFound
		}

		slog.Error("failed to query user", "error", err.Error())
		return nil, common.ErrInternalServerError.WithError(err)
	}

	return result, nil
}
