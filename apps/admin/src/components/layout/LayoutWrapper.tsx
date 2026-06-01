"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import AuthLayout from "../shared/Layout/authLayout";
import DashboardLayout from "@repo//ui/src/components/shared/dashboardLayout";
import {
  Home,
  Users,
  HelpCircle,
  BookOpen,
  FileBarChart,
  LogOut,
} from "lucide-react";
import { MLPExamsIcon, MLPFlashCardIcon } from "@/components/shared/icons";

interface LayoutWrapperProps {
  children: ReactNode;
}

const LayoutWrapper = ({ children }: LayoutWrapperProps) => {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // Prevent flash by waiting for client-side hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Wait for pathname to be available before rendering
  // This prevents flash of wrong layout during hydration
  if (!mounted || !pathname) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "var(--background, #f5f5f5)",
        }}
      />
    );
  }

  const isPublicRoute = pathname === "/sign-in";

  // If we're on the sign-in page, always show auth layout
  if (isPublicRoute) {
    return <AuthLayout>{children}</AuthLayout>;
  }

 interface SidebarLink {
  title: string;
  links: {
    icon?: React.ReactElement;
    iconComponent?: React.ComponentType<{ color?: string }>;
    name: string;
    slug: string;
    isComingSoon: boolean;  
  }[]; // <-- notice this change
}
  const sideBarLinks: SidebarLink[] = [
    {
      title:"",
      links:[
    {
      icon: (
        <Home
          className={`w-5 h-5 ${pathname === "/" ? "#FEB5DF" : "#ffffff"}`}
        />
      ),
      name: "Dashboard",
      slug: "/",
      isComingSoon: false,
    },
    {
      icon: (
        <Users
          className={`w-5 h-5 ${pathname === "/users" ? "#FEB5DF" : "#ffffff"}`}
        />
      ),
      name: "Users",
      slug: "/users",
      isComingSoon: false,
    },

    {
      iconComponent: MLPFlashCardIcon,
      name: "Flashcards",
      slug: "/flashcards",
      isComingSoon: false,
    },
    {
      icon: (
        <BookOpen
          className={`w-5 h-5 ${pathname === "/mcq-topics" ? "#FEB5DF" : "#ffffff"}`}
        />
      ),
      name: "MCQs",
      slug: "/mcq-topics",
      isComingSoon: false,
    },
    {
      icon: (
        <MLPExamsIcon
          color={pathname.startsWith("/blogs") ? "#FEB5DF" : "#ffffff"}
        />
      ),
      name: "Blogs",
      slug: "/blogs",
      isComingSoon: false,
    },
  ]
  }
  ];

  return (
    <DashboardLayout sideBarLinks={sideBarLinks}>{children}</DashboardLayout>
  );
};

export default LayoutWrapper;
