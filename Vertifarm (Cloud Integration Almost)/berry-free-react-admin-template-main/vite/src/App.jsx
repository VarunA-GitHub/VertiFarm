import { RouterProvider } from 'react-router-dom';

// routing
import router from 'routes';

// project imports
import NavigationScroll from 'layout/NavigationScroll';
import ThemeCustomization from 'themes';
import { FarmingProvider } from 'contexts/FarmingContext';
import { AuthProvider } from 'contexts/AuthContext';
import { AlertProvider } from 'contexts/AlertContext';

// auth provider

// ==============================|| APP ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      <NavigationScroll>
        <AuthProvider>
          <FarmingProvider>
            <AlertProvider>
              <RouterProvider router={router} />
            </AlertProvider>
          </FarmingProvider>
        </AuthProvider>
      </NavigationScroll>
    </ThemeCustomization>
  );
}
