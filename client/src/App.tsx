import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/Home";
import Results from "@/pages/Results";
import Privacy from "@/pages/Privacy";
import Dashboard from "@/pages/Dashboard";
import Pricing from "@/pages/Pricing";
import MetadataGenerator from "@/pages/MetadataGenerator";
import WhatIsSamlMetadata from "@/pages/WhatIsSamlMetadata";
import SamlValidationGuide from "@/pages/SamlValidationGuide";
import SamlMetadataErrors from "@/pages/SamlMetadataErrors";
import Support from "@/pages/Support";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";
import { initGA } from "./lib/analytics";
import { useAnalytics } from "./hooks/use-analytics";

function Router() {
  useAnalytics();
  
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/results" component={Results} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/pricing" component={Pricing} />
      <Route path="/saml-metadata-generator" component={MetadataGenerator} />
      <Route path="/what-is-saml-metadata" component={WhatIsSamlMetadata} />
      <Route path="/saml-metadata-validation-guide" component={SamlValidationGuide} />
      <Route path="/common-saml-metadata-errors" component={SamlMetadataErrors} />
      <Route path="/support" component={Support} />
      <Route path="/privacy" component={Privacy} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    if (!import.meta.env.VITE_GA_MEASUREMENT_ID) {
      console.warn('Missing required Google Analytics key: VITE_GA_MEASUREMENT_ID');
    } else {
      initGA();
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
