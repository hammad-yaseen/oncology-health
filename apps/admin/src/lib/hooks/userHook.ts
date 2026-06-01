import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUsers, setMetrics, setExamDate } from "../store/Slices/UserSlice";
import UserController from "../controllers/userController";

export const useUsers = (newQueryParams: any) => {
  const stateData = useSelector((state: any) => state?.User?.users);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const queryParamsString = useMemo(
    () => JSON.stringify(newQueryParams || {}),
    [newQueryParams]
  );
  const stateQueryParamsString = useMemo(
    () => JSON.stringify(stateData?.queryParams || {}),
    [stateData?.queryParams]
  );
  const prevQueryParamsRef = useRef<string>("");

  const handleFetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      const res: any = await UserController.getUsers(newQueryParams);

      dispatch(
        setUsers({
          users: res?.data || [],
          totalPages: res?.pagination?.totalPages || 1,
          queryParams: newQueryParams || {},
        })
      );
    } catch (error) {
      console.log("@Error", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, newQueryParams]);

  useEffect(() => {
    if (queryParamsString !== prevQueryParamsRef.current) {
      prevQueryParamsRef.current = queryParamsString;

      if (
        !stateData?.users?.length ||
        queryParamsString !== stateQueryParamsString
      ) {
        handleFetchData();
      }
    }
  }, [
    queryParamsString,
    stateQueryParamsString,
    stateData?.users?.length,
    handleFetchData,
  ]);

  return {
    isLoading,
    users: stateData?.users || [],
    pagination: { totalPages: stateData?.totalPages || 1 },
  };
};

export const useDashboardStats = () => {
  const metrics = useSelector((state: any) => state?.User?.metrics);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const fetchDashboardStats = useCallback(async () => {
    try {
      setIsLoading(true);
      const res: any = await UserController.getDashboardStats({});
      dispatch(setMetrics(res || {}));
    } catch (error) {
      console.log("@Dashboard Stats Error", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (!Object.keys(metrics || {}).length) {
      fetchDashboardStats();
    }
  }, [fetchDashboardStats, metrics]);

  return {
    isLoading,
    stats: metrics || {},
  };
};

export const useExamDate = () => {
  const examDate = useSelector((state: any) => state?.User?.examDate);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const fetchExamDate = useCallback(async () => {
    try {
      setIsLoading(true);
      const res: any = await UserController.getExamDate();
      // DefaultController.get returns res.data.data
      dispatch(setExamDate(res?.examDate || ""));
    } catch (error) {
      console.log("@Fetch Exam Date Error", error);
    } finally {
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (examDate === null) {
      fetchExamDate();
    }
  }, [examDate, fetchExamDate]);

  return {
    isLoading,
    examDate,
    refetch: fetchExamDate,
  };
};

export const useUpdateExamDate = () => {
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const updateExamDate = useCallback(
    async (data: { examDate: string }) => {
      try {
        setIsLoading(true);
        const res: any = await UserController.updateExamDate(data);
        // If API returns the new date, use it; otherwise use the one we sent
        const updatedDate = res?.data?.examDate || data.examDate;
        dispatch(setExamDate(updatedDate));
        return res;
      } catch (error) {
        console.log("@Update Exam Date Error", error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [dispatch]
  );

  return {
    isLoading,
    updateExamDate,
  };
};