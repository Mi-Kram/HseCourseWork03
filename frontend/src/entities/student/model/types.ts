export type Student = {
  id: string;
  username?: string | null;
  firstname?: string | null;
  lastname?: string | null;
  platoon?: string | null;
  department?: string | null;
};

export type UpdateStudentRequest = {
  username?: string | null;
  firstname?: string | null;
  lastname?: string | null;
  platoon?: string | null;
  department?: string | null;
  password?: string | null;
  repeated_password?: string | null;
};
