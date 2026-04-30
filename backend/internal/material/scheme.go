package material

type MaterialType string

const (
	MaterialTypePdf        MaterialType = "pdf"
	MaterialTypeVideo      MaterialType = "video"
	MaterialTypeImage      MaterialType = "image"
	MaterialTypeStaticTest MaterialType = "statictest"
)

type Section struct {
	ID       string  `json:"id"`
	Name     string  `json:"name"`
	ParentID *string `json:"parent_id"`
}

type Material struct {
	ID          string       `json:"id"`
	Title       string       `json:"title"`
	Description *string      `json:"description"`
	Type        MaterialType `json:"type"`
	Size        int64        `json:"size"`
	SectionID   string       `json:"section_id"`
}

// Handler

type GetMaterialsResponse struct {
	Sections  []Section  `json:"sections"`
	Materials []Material `json:"materials"`
}

type CreateMaterialRequest struct {
	Title       string       `form:"title" binding:"required"`
	Description *string      `form:"description"`
	Type        MaterialType `form:"type" binding:"required"`
	SectionID   string       `form:"section_id"`
}

type CreateSectionRequest struct {
	Name     string  `json:"name" binding:"required"`
	ParentID *string `json:"parent_id"`
}
