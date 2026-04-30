package statistics

type statisticsService struct {
	repository StatisticsRepository
}

func NewService(repository StatisticsRepository) StatisticsService {
	return &statisticsService{
		repository: repository,
	}
}

func (s *statisticsService) GetMaterialsViewsByUserID(userID string) ([]MaterialViewByUserResponse, error) {
	return s.repository.GetMaterialsViewsByUserID(userID)
}

func (s *statisticsService) StoreMaterialView(view NewMaterialView) error {
	return s.repository.StoreMaterialView(view)
}
