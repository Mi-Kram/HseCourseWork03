package user

type UserService interface {
	GetUserById(userID string) (*User, error)
	GetUserRolesById(userID string) ([]string, error)
}

type UserRepository interface {
	GetUserById(id string) (*User, error)
	GetUserRolesById(userID string) ([]string, error)

	GetUsersByRole(role string) ([]User, error)

	CreateUser(user *User, roles []string) error
	UpdateUser(user *User) error
	DeleteUser(userID string) error
}
