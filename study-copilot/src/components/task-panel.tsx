"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { createTask, updateTask, deleteTask, type CreateTaskInput } from "@/actions/tasks";
import { useToast } from "@/hooks/use-toast";
import type { Task, TaskStatus, TaskPriority } from "@prisma/client";

const statusLabels: Record<TaskStatus, string> = {
  TODO: "To Do",
  DOING: "Doing",
  DONE: "Done",
};

const priorityLabels: Record<TaskPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

type TaskPanelProps = {
  tasks: Task[];
};

export function TaskPanel({ tasks }: TaskPanelProps) {
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [newTitle, setNewTitle] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const { toast } = useToast();

  const filtered = tasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    return true;
  });

  const handleAdd = async () => {
    const title = newTitle.trim();
    if (!title) return;
    const res = await createTask({ title });
    if (res.error) {
      toast({ title: "Failed to add task", variant: "destructive" });
    } else {
      setNewTitle("");
      toast({ title: "Task added" });
    }
  };

  const handleUpdateStatus = async (task: Task, status: TaskStatus) => {
    const res = await updateTask(task.id, { status });
    if (res.error) {
      toast({ title: "Failed to update", variant: "destructive" });
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    const title = editTitle.trim();
    if (!title) return;
    const res = await updateTask(editing.id, { title });
    if (res.error) {
      toast({ title: "Failed to update", variant: "destructive" });
    } else {
      setEditing(null);
      setEditTitle("");
    }
  };

  const handleDelete = async (task: Task) => {
    await deleteTask(task.id);
    toast({ title: "Task deleted" });
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <h2 className="text-lg font-semibold">Tasks</h2>
        <div className="flex flex-wrap gap-2 pt-2">
          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as TaskStatus | "all")}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              {(Object.keys(statusLabels) as TaskStatus[]).map((s) => (
                <SelectItem key={s} value={s}>
                  {statusLabels[s]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={priorityFilter}
            onValueChange={(v) => setPriorityFilter(v as TaskPriority | "all")}
          >
            <SelectTrigger className="w-[120px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priority</SelectItem>
              {(Object.keys(priorityLabels) as TaskPriority[]).map((p) => (
                <SelectItem key={p} value={p}>
                  {priorityLabels[p]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Add task..."
            aria-label="New task title"
          />
          <Button onClick={handleAdd} size="icon" aria-label="Add task">
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <ul className="space-y-2">
          {filtered.length === 0 ? (
            <li className="text-sm text-muted-foreground py-4 text-center">
              No tasks yet. Add one above or use: add task &lt;title&gt;
            </li>
          ) : (
            filtered.map((task) => (
              <li
                key={task.id}
                className="flex items-center gap-2 p-2 rounded-md border bg-muted/30 hover:bg-muted/50"
              >
                <Select
                  value={task.status}
                  onValueChange={(v) => handleUpdateStatus(task, v as TaskStatus)}
                >
                  <SelectTrigger className="w-[100px] h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(statusLabels) as TaskStatus[]).map((s) => (
                      <SelectItem key={s} value={s}>
                        {statusLabels[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Badge variant="secondary" className="text-xs">
                  {priorityLabels[task.priority]}
                </Badge>
                <button
                  className="flex-1 text-left truncate"
                  onClick={() => {
                    setEditing(task);
                    setEditTitle(task.title);
                  }}
                >
                  {task.title}
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleDelete(task)}
                  aria-label={`Delete task ${task.title}`}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </li>
            ))
          )}
        </ul>
      </CardContent>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit task</DialogTitle>
          </DialogHeader>
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Task title"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
