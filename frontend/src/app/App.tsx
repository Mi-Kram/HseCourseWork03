import { AppProviders } from '@/app/providers/AppProviders';
import { AppRouter } from '@/app/router/AppRouter';
import 'react-pdf/dist/Page/TextLayer.css';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import '@/app/styles/scroll.css'

export function App() {
  return (
    <AppProviders>
      <AppRouter />
    </AppProviders>
  );
}
