"use client";
import React from "react";
import StatCard from "@/components/shared/statCard";
import {
  MLPExamsIcon,
  MLPQuestionIcon,
  MLPTestsIcon,
  MLPUserIcon,
} from "@/components/shared/icons";
import DashboardNavbarV1 from "@/components/shared/dashboardLayout/dashboardNavbarV1";
import { useDashboardStats } from "../../../lib/hooks/userHook";
import { Typography } from "@/components/shared/typography";
import StatCardSkeleton from "@/components/shared/skeletons/statCardSkeleton";
import { adminDashboardLinks } from "@/components/shared/dashboardLayout/dashboardLinks";
import { signoutHandler } from "../../../components/shared/signoutHandler";
import { useExamDate, useUpdateExamDate } from "../../../lib/hooks/userHook";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import ToastController from "../../../lib/controllers/toastController";
import { Skeleton } from "@/components/ui/skeleton";
const DashboardView = () => {
  const { stats, isLoading } = useDashboardStats();
  const { examDate, isLoading: isExamLoading } = useExamDate();
  const { updateExamDate, isLoading: isUpdating } = useUpdateExamDate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newDate, setNewDate] = useState("");

  useEffect(() => {
    if (examDate) {
      const formattedDate = new Date(examDate).toISOString().split("T")[0];
      if (formattedDate) setNewDate(formattedDate);
    }
  }, [examDate]);

  const handleUpdate = async () => {
    try {
      const res: any = await updateExamDate({ examDate: newDate });
      ToastController.success(res?.message || "Exam date updated successfully");
      setIsModalOpen(false);
    } catch (error: any) {
      ToastController.error(error || "Failed to update exam date");
      console.error(error);
    }
  };

  const statCards = [
    {
      title: "Total Registered Users",
      stat: stats?.totalUsers || 0,
      topLeftIcon: <MLPUserIcon color="#000" className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#C5D786",
    },
    {
      title: "Total Flashcard Topics ",
      stat: stats?.totalFlashcardTopics || 0,
      topLeftIcon: <MLPExamsIcon color="#000" className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#FEB5DF",
    },
    {
      title: "Total Flashcard Questions ",
      stat: stats?.totalFlashcardQuestions || 0,
      topLeftIcon: <MLPQuestionIcon className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#FFBEBE",
    },
    {
      title: "Total MCQ Topics ",
      stat: stats?.totalMcqTopics || 0,
      topLeftIcon: <MLPExamsIcon color="#000" className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#FEB5DF",
    },
    {
      title: "Total MCQ Questions ",
      stat: stats?.totalMcqQuestions || 0,
      topLeftIcon: <MLPQuestionIcon className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#FFBEBE",
    },
  ];

  const userStatCards = [
    {
      title: "Exams Created by Users",
      stat: stats?.completedExams || 0,
      topLeftIcon: <MLPTestsIcon color="#000" className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#F5D867",
    },
    {
      title: "Tests Created by Users",
      stat: stats?.completedTests || 0,
      topLeftIcon: <MLPTestsIcon color="#000" className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#C5D786",
    },
    {
      title: "Flashcards Flipped by Users",
      stat: stats?.totalFlashcardsReviewed || 0,
      topLeftIcon: <MLPQuestionIcon className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#FEB5DF",
    },
    {
      title: "Questions Answered by Users",
      stat: stats?.totalTumorQuestionsAnswered || 0,
      topLeftIcon: <MLPExamsIcon color="#000" className="2xl:size-6 size-5" />,
      bottomRightIcon: "",
      bgColor: "#FFBEBE",
    },
  ];

  return (
    <>
      <DashboardNavbarV1
        title="Dashboard Analytics"
        sideBarLinks={adminDashboardLinks()}
        onSignOut={signoutHandler().handleSignOut}
        hideProfile={true}
      />
      <div className="2xl:px-[50px] md:px-[30px] px-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-card p-6 rounded-2xl   mb-12">
            <div className="flex flex-col gap-1">
              <Typography variant="TMedium16" className="text-gray-500 uppercase tracking-wider">
                Current FRCR2A Exam Date
              </Typography>
              <Typography variant="TSemibold24" className="text-black">
                {isExamLoading ? (
                  <Skeleton className="h-6 w-full mt-1" />
                ) : examDate ? (
                  new Date(examDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })
                ) : (
                  "Not Set"
                )}
              </Typography>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              <Button
                onClick={() => setIsModalOpen(true)}
                disabled={isUpdating}
                className="h-12 px-8  text-white font-semibold transition-all shadow-md hover:shadow-lg disabled:opacity-50 w-full sm:w-auto mt-auto"
              >
                Update Exam Date 
              </Button>
            </div>
          </div>
        <div className="flex flex-col gap-4">
          <Typography variant="TSemibold24">
            Admin-Created Content
          </Typography>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            {isLoading
              ? [1, 2, 3, 4].map((item, index) => {
                  return <StatCardSkeleton key={index} />;
                })
              : statCards?.map((item: any, index: number) => {
                  return (
                    <StatCard
                      key={index}
                      bgColor={item.bgColor}
                      title={item.title}
                      stat={item.stat}
                      topLeftIcon={item.topLeftIcon}
                      bottomRightIcon={item.bottomRightIcon}
                      onClick={() => {}}
                    />
                  );
                })}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Typography variant="TSemibold24">
            User Engagement Activity
          </Typography>
         
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {isLoading
              ? [1, 2, 3, 4].map((item, index) => {
                  return <StatCardSkeleton key={index} />;
                })
              : userStatCards?.map((item, index) => {
                  return (
                    <StatCard
                      key={index}
                      bgColor={item.bgColor}
                      title={item.title}
                      stat={item.stat}
                      topLeftIcon={item.topLeftIcon}
                      bottomRightIcon={item.bottomRightIcon}
                      onClick={() => {}}
                    />
                  );
                })}
          </div>

          
        </div>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="max-w-[500px]  p-8 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-center">Update Exam Date</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-6 mt-6">
              <div className="space-y-2">
                <Typography variant="TMedium14" className="text-gray-500">
                  Select New Exam Date
                </Typography>
                <input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="h-[40px] bg-background xl:h-[45px] w-full  !text-[#000]   font-medium rounded-[40px] px-5  border font-ttCommons  border-[#8D8D8B]    pr-[20px] py-2   hover:outline-none   bg-field   outline-none text-sm 2xl:text-base  placeholder:text-[#8D8D8B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 w-full pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="  border-gray-200 hover:bg-gray-50"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpdate}
                  disabled={!newDate || isUpdating}
                  loading={isUpdating}
                  className="  text-white font-semibold shadow-md"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default DashboardView;
