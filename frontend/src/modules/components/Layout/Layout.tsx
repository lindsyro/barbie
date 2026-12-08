import { AuthModals } from "@/modules/components/Auth/AuthModals";
import { Header } from "./components/Header/Header";
import { Footer } from "./components/Footer/Footer";

export interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="app-layout">
      <Header />
      <main className="app-main">{children}</main>
      <AuthModals />
      <Footer />
    </div>
  );
};
