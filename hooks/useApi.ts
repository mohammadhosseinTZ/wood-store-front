import { useState } from "react";
import { useRouter } from "next/navigation";
import { handleError } from "../lib/handleErrors";
import { useToast } from "./useToast";

export const useApi = () => {
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [loadingById, setLoadingById] = useState<Record<string, boolean>>({
    // This is beacuase, parent is ssr and when page rendered child skeleton dosent work correct without specefice these variables 
    loadingTable: true,
    loadingFilterTypeOne: true,
    loadingFilterTypeTwo: true,
    loadingBoxInfo: true,
  });

  const [error, setError] = useState<null | any>(null);
  const router = useRouter();

  const fetchData = async (
    apiCall: () => Promise<any>,
    toastSuccessResponst: boolean = false,
    loadingId?: string
  ): Promise<any | null> => {

    if (loadingId) {
      setLoadingById(prev => ({ ...prev, [loadingId]: true }));
    } else {
      setLoading(true);
    }

    try {
      const apiPromise = apiCall();
      const result = await Promise.all([apiPromise]);

      // FOR SHOWING TOAST OR NOT
      if (toastSuccessResponst) {
        result.forEach((el: any) => {
          [...el.data.messages].forEach(d => toast.success(d))
        })
      }

      return result[0] as any;

    } catch (err: any) {


      setError(err);
      await handleError(err, router);

      if (err.response.data.messages.length > 0) {

        const error = err.response.data.messages as string[]

        [...error].forEach(el => toast.error(el))

      } else {
        console.log("");
      }
      return err;

    } finally {
      if (loadingId) {
        setLoadingById(prev => ({ ...prev, [loadingId]: false }));
      } else {
        setLoading(false);
      }
    }

  };

  return { fetchData, loading, loadingById, error };
};
