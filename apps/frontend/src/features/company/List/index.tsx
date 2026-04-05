'use client';
import { useQuery } from '@tanstack/react-query';
import { postCompaniesList } from '@repo/api_client';
import type { Company } from '@repo/api_client';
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

interface CompanyListProps {
  onEdit: (company: Company) => void;
  onDelete: (company: Company) => void;
  page: number;
  onPageChange: (page: number) => void;
}

const LIMIT = 10;

export function CompanyList({ onEdit, onDelete, page, onPageChange }: CompanyListProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['companies', page],
    queryFn: () => postCompaniesList({ page, limit: LIMIT }),
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  const companies = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>名前</TableHead>
            <TableHead>備考</TableHead>
            <TableHead className="w-32" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground">
                データがありません
              </TableCell>
            </TableRow>
          ) : (
            companies.map((company) => (
              <TableRow key={company.id}>
                <TableCell>{company.name}</TableCell>
                <TableCell className="text-muted-foreground">{company.note ?? '-'}</TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={() => onEdit(company)}>
                      編集
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => onDelete(company)}>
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
