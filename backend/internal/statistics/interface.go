package statistics

type StatisticsService interface {
	GetMaterialsViewsByUserID(userID string) ([]MaterialViewByUserResponse, error)
	StoreMaterialView(view NewMaterialView) error
}

type StatisticsRepository interface {
	GetMaterialsViewsByUserID(userID string) ([]MaterialViewByUserResponse, error)
	StoreMaterialView(view NewMaterialView) error
}
