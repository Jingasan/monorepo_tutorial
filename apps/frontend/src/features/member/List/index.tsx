'use client';
import { useQuery } from '@tanstack/react-query';
import { postMembersList, postDepartmentsList } from '@repo/api_client';
import type { Member } from '@repo/api_client';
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

interface MemberListProps {
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  page: number;
  onPageChange: (page: number) => void;
}

const LIMIT = 10;

export function MemberList({ onEdit, onDelete, page, onPageChange }: MemberListProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['members', page],
    queryFn: () => postMembersList({ page, limit: LIMIT }),
  });

  const { data: departmentsData } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => postDepartmentsList({ page: 1, limit: 100 }),
  });

  const departmentMap = new Map(
    (departmentsData?.data ?? []).map((d) => [d.id, d.name])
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

  const members = data?.data ?? [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>番号</TableHead>
            <TableHead>名前</TableHead>
            <TableHead>部門</TableHead>
            <TableHead>備考</TableHead>
            <TableHead className="w-32" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                データがありません
              </TableCell>
            </TableRow>
          ) : (
            members.map((member) => (
              <TableRow key={member.id}>
                <TableCell>{member.number}</TableCell>
                <TableCell>{member.name}</TableCell>
                <TableCell>{departmentMap.get(member.departmentId) ?? member.departmentId}</TableCell>
                <TableCell className="text-muted-foreground">{member.note ?? '-'}</TableCell>
                <TableCell>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={() => onEdit(member)}>
                      編集
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => onDelete(member)}>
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
