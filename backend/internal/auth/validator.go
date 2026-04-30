package auth

import (
	"VuzLms/internal/common"
	"strings"
)

func trimStringPtr(s *string) *string {
	if s == nil {
		return nil
	}
	if ss := strings.TrimSpace(*s); ss != "" {
		return &ss
	}
	return nil
}

func validateUsernameLogin(r *UsernameLogin) error {
	if r.Username = strings.TrimSpace(r.Username); r.Username == "" {
		return common.ErrBadRequest.WithMessage("username is empty")
	}
	if r.Password = strings.TrimSpace(r.Password); r.Password == "" {
		return common.ErrBadRequest.WithMessage("password is empty")
	}
	return nil
}

func validateFirstLastNameLogin(r *FirstLastNameLogin) error {
	if r.Firstname = strings.TrimSpace(r.Firstname); r.Firstname == "" {
		return common.ErrBadRequest.WithMessage("firsname is empty")
	}
	if r.Lastname = strings.TrimSpace(r.Lastname); r.Lastname == "" {
		return common.ErrBadRequest.WithMessage("lastname is empty")
	}
	if r.Password = strings.TrimSpace(r.Password); r.Password == "" {
		return common.ErrBadRequest.WithMessage("password is empty")
	}

	r.Platoon = trimStringPtr(r.Platoon)
	r.Department = trimStringPtr(r.Department)
	return nil
}

func validateRegisterStudent(r RegisterStudent) error {
	// Firstname
	if len(strings.TrimSpace(r.Firstname)) != len(r.Firstname) {
		return common.ErrBadRequest.WithMessage("firstname: spaces at the edges are not allowed")
	}
	if len(r.Firstname) == 0 {
		return common.ErrBadRequest.WithMessage("firstname: empty value")
	}
	if len(r.Firstname) < 2 {
		return common.ErrBadRequest.WithMessage("firstname: too short")
	}
	if strings.Contains(r.Firstname, "  ") {
		return common.ErrBadRequest.WithMessage("firstname: double spaces are not allowed")
	}

	// Lastname
	if len(strings.TrimSpace(r.Lastname)) != len(r.Lastname) {
		return common.ErrBadRequest.WithMessage("lastname: spaces at the edges are not allowed")
	}
	if len(r.Lastname) == 0 {
		return common.ErrBadRequest.WithMessage("lastname: empty value")
	}
	if len(r.Lastname) < 2 {
		return common.ErrBadRequest.WithMessage("lastname: too short")
	}
	if strings.Contains(r.Lastname, "  ") {
		return common.ErrBadRequest.WithMessage("lastname: double spaces are not allowed")
	}

	// Platoon
	if len(strings.TrimSpace(r.Platoon)) != len(r.Platoon) {
		return common.ErrBadRequest.WithMessage("platoon: spaces at the edges are not allowed")
	}
	if len(r.Platoon) == 0 {
		return common.ErrBadRequest.WithMessage("platoon: empty value")
	}

	if r.Department != nil {
		if len(strings.TrimSpace(*r.Department)) != len(*r.Department) {
			return common.ErrBadRequest.WithMessage("department: spaces at the edges are not allowed")
		}
	}

	// Password
	if len(strings.TrimSpace(r.Password)) != len(r.Password) {
		return common.ErrBadRequest.WithMessage("password: spaces at the edges are not allowed")
	}
	if len(r.Password) < 4 {
		return common.ErrBadRequest.WithMessage("password: too short")
	}
	if r.Password != r.RepeatedPassword {
		return common.ErrBadRequest.WithMessage("repeated_password: passwords are different")
	}

	return nil
}
