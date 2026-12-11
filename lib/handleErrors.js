import { useToast } from "@/hooks/useToast"

export const handleError = async (err, router) => {
  const toast = useToast();
  const status = err?.response?.status;

  if (!status) {
    toast.error("خطا در دریافت اطلاعات. اینترنت خود را بررسی کنید.");
    return;
  }

  switch (status) {
    case 400:
    case 422:
      if (err.response.data?.errors) {
        const errors = err.response.data.errors;
        for (const key in errors) {
          if (errors.hasOwnProperty(key)) {
            errors[key].forEach((errMsg) => toast.error(errMsg));
          }
        }
      } else {
        toast.error("درخواست نامعتبر");
      }
      break;
    case 401: toast.error("Unathorized");
      // await exit()
      // router.push("/login");
      break;
    case 403:
      toast.error("IP شما مسدود شده!");
      // await exit()
      // router.push("/login");
      break;
    case 404:
      toast.error("صفحه یا اطلاعات پیدا نشد");
      break;
    case 405:
      toast.error("روش ارسال داده پشتیبانی نمی‌شود");
      break;
    case 409:
      toast.error("تداخل اطلاعات رخ داده است");
      break;
    case 500:
      toast.error("خطای سرور داخلی");
      break;
    case 502:
      toast.error("خطای سرور: Bad Gateway");
      break;
    case 503:
      toast.error("سرور در دسترس نیست");
      break;
    case 504:
      toast.error("درخواست شما زمان‌بر بود، دوباره تلاش کنید");
      break;
    case 11:
      toast.error("فاصله زمانی انتخاب‌ شده بیش از حد مجاز است. حداکثر فاصله زمانی مجاز ۵ روز می‌باشد.");
      break;
    default:
      toast.error("خطایی رخ داده است");
  }
};

