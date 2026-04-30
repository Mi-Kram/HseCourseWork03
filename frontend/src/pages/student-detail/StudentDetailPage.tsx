import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '@/entities/student/api/studentApi';
import { statsApi } from '@/entities/stats/api/statsApi';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';

import { StudentCommonInfo } from './StudentCommonInfo';
import { StudentLogs } from './StudentLogs';
import { Box } from '@mui/material';

export function StudentDetailPage() {
  const { studentId } = useParams<{ studentId: string }>();

  const qs = useQuery({
    queryKey: ['student', studentId],
    queryFn: async () => studentApi.getById(studentId!),
    enabled: Boolean(studentId)
  });

  const ql = useQuery({
    queryKey: ['logs', `${studentId}-logs`],
    queryFn: async () => statsApi.getMaterialViewsByStudentId(studentId!),
    enabled: Boolean(studentId)
  });

  if (qs.isLoading || ql.isLoading) return <LoadingScreen />

  return (
    <>
      {<StudentCommonInfo student={qs.data} />}
      <Box sx={{ m: 2 }} />
      {<StudentLogs logs={ql.data} />}
    </>
  );
}
