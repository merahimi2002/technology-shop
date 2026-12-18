import { AdminCategories } from '@/components/admin/admin-categories';
import { DEFAULT_ADMIN_PAGE_SIZE } from '@/lib/pagination';
export default function Loading() {
  return (
    <AdminCategories
      loading
      categories={[]}
      page={1}
      pages={1}
      pageSize={DEFAULT_ADMIN_PAGE_SIZE}
    />
  );
}
