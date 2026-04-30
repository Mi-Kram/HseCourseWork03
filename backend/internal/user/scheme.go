package user

type UserRole struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

type User struct {
	ID           string  `json:"id"`
	Username     *string `json:"username,omitempty"`
	Firstname    *string `json:"firstname,omitempty"`
	Lastname     *string `json:"lastname,omitempty"`
	Platoon      *string `json:"platoon,omitempty"`
	Department   *string `json:"department,omitempty"`
	PasswordHash string  `json:"-"`
}
