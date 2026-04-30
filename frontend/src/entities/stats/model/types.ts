export type MaterialViewLog = {
  student_id: string;
  material_id: string;
  material_title: string;
  
  viewed_at: Date;
  first_view: Date;
  last_view: Date;
  views_count: number;
};