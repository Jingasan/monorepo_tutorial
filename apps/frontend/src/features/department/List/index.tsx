'use client';
import { useQuery } from '@tanstack/react-query';
import { postDepartmentsList, postCompaniesList } from '@repo/api_client';
import type { Department } from '@repo/api_client';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

interface DepartmentListProps {
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
  page: number;
  onPageChange: (page: number) => void;
}

const LIMIT = 10;

export function DepartmentList({ onEdit, onDelete, page, onPageChange }: DepartmentListProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['departments', page],
    queryFn: () => postDepartmentsList({ page, limit: LIMIT }),
  });

  const { data: companiesData } = useQuery({
    queryKey: ['companies-all'],
    queryFn: () => postCompaniesList({ page: 1, limit: 100 }),
  });

  const companyMap = new Map(
    (companiesData?.data ?? []).map((c) => [c.id, c.name])
  );

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  const departments = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>番号</TableHead>
            <TableHead>名前</TableHead>
            <TableHead>企業</TableHead>
            <TableHead>備考</TableHead>
            <TableHead className="w-32" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {departments.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                データがありません
              </TableCell>
            </TableRow>
          ) : (
            departments.map((department) => (
              <TableRow key={department.id}>
                <TableCell>{department.number}</TableCell>
                <TableCell>{department.name}</TableCell>
                <TableCell>{companyMap.get(department.companyId) ?? department.companyId}</TableCell>
                <TableCell className="text-muted-foreground">{department.note ?? '-'}</TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={() => onEdit(department)}>
                      編集
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => onDelete(department)}>
                      削除
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            前へ
          </Button>
          <span className="text-sm py-1.5 px-2">
            {page} / {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            次へ
          </Button>
        </div>
      )}
    </div>
  );
}
