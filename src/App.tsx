import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import DiscordCallback from "./pages/DiscordCallback";
import TermsOfService from "./pages/TermsOfService";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Guides from "./pages/Guides";
import GuideRunnerRole from "./pages/GuideRunnerRole";
import GuidePersonalFeed from "./pages/GuidePersonalFeed";
import GuideCommands from "./pages/GuideCommands";
import GuideCoopRuns from "./pages/GuideCoopRuns";
import ScrollToTop from "./components/ScrollToTop";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/src-link" element={<Dashboard />} />
          <Route path="/dashboard/share" element={<Dashboard />} />
          <Route path="/dashboard/:guildId" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/login/callback" element={<DiscordCallback />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/guides/runner-role" element={<GuideRunnerRole />} />
          <Route path="/guides/personal-feed" element={<GuidePersonalFeed />} />
          <Route path="/guides/commands" element={<GuideCommands />} />
          <Route path="/guides/coop-runs" element={<GuideCoopRuns />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
