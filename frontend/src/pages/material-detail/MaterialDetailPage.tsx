import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { useQuery } from '@tanstack/react-query';
import { materialApi } from '@/entities/material/api/materialApi';
import { sectionApi } from '@/entities/section/api/sectionApi';
import { BreadcrumbsPath } from '@/shared/ui/BreadcrumbsPath';
import { LoadingScreen } from '@/shared/ui/LoadingScreen';
import { MaterialViewer } from '@/entities/material/ui/MaterialViewer';
import { getFilenameWithoutExtension } from '@/shared/lib/file';
import { Alert } from '@mui/material';

export function MaterialDetailPage() {
  const { materialId } = useParams<{ materialId: string }>();
  const navigate = useNavigate();

  if (!materialId) {
    navigate(-1);
  }

  const materialQuery = useQuery({
    queryKey: ['material', materialId],
    queryFn: async () => materialApi.getById(materialId!),
    enabled: Boolean(materialId)
  });

  const pathQuery = useQuery({
    queryKey: ['path', materialQuery.data?.section_id ?? ''],
    queryFn: async () => sectionApi.getPath(materialQuery.data!.section_id),
    enabled: Boolean(materialQuery.data?.section_id)
  });

  const contentQuery = useQuery({
    queryKey: ['material-content', materialId],
    queryFn: async () => materialApi.getContent(materialId!),
    enabled: Boolean(materialId),

    // gcTime: 5*60*1000, // 5m
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
  });

  const pathParts = useMemo(() => {
    const raw = pathQuery.data ?? [];
    return raw.map((p) => ({ id: p.id, label: p.name }));
  }, [pathQuery.data]);

  if (materialQuery.isLoading) return <LoadingScreen />;

  const material = materialQuery.data;
  if (!material) return (
    <Alert severity="error" sx={{ width: 'fit-content', justifySelf: 'center' }}>
      Не удалось загрузить материал
    </Alert>
  )

  return (
    <Stack spacing={2.5}>
      <Box>
        <BreadcrumbsPath
          parts={pathParts}
          tail={getFilenameWithoutExtension(material.title)}
          onRootClick={() => navigate('/materials')}
          onPartClick={(id) => navigate(`/materials/section/${id}`)}
        />
      </Box>

      <Paper sx={{ p: 2.5 }}>
        <Typography variant="h4" sx={{ mb: 1 }}>
          {getFilenameWithoutExtension(material.title)}
        </Typography>

        {material.description && (
          <Typography sx={{ opacity: 0.85, whiteSpace: 'pre-wrap', textAlign: 'justify' }}>
            {material.description}
          </Typography>
        )}

        <Divider sx={{ my: 2.5 }} />

        <MaterialViewer
          material={material}
          blob={contentQuery.data ?? null}
          isLoading={contentQuery.isLoading}
        />
      </Paper>
    </Stack>
  );
}
