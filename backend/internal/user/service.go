package user

type userService struct {
	repository UserRepository
}

func NewService(rep UserRepository) UserService {
	return &userService{
		repository: rep,
	}
}

func (s userService) GetUserById(userID string) (*User, error) {
	return s.repository.GetUserById(userID)
}

func (s userService) GetUserRolesById(userID string) ([]string, error) {
	return s.repository.GetUserRolesById(userID)
}
