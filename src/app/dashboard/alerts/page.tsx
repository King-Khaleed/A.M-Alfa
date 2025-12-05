"use client";

import * as React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Archive,
  MailCheck,
  Snooze,
  Filter,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { alertsData } from "@/lib/data";
import type { Alert } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

const priorityStyles = {
  critical: {
    bar: "bg-red-500",
    badge: "bg-red-500/10 text-red-700 border-red-200",
    text: "text-red-700",
  },
  warning: {
    bar: "bg-orange-400",
    badge: "bg-orange-400/10 text-orange-700 border-orange-200",
    text: "text-orange-700",
  },
  info: {
    bar: "bg-blue-500",
    badge: "bg-blue-500/10 text-blue-700 border-blue-200",
    text: "text-blue-700",
  },
};

function AlertCard({ alert }: { alert: Alert }) {
  const styles = priorityStyles[alert.priority];
  const isUnread = alert.status === 'unread';

  return (
    <div className={cn(
        "flex items-start gap-4 p-4 border-b transition-colors hover:bg-muted/50",
        isUnread && "bg-primary/5"
    )}>
      <div className={cn("w-1.5 h-10 rounded-full", styles.bar)}></div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <p className={cn("font-semibold", isUnread && styles.text)}>{alert.title}</p>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(alert.timestamp, { addSuffix: true })}
          </span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
        <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className={styles.badge}>{alert.priority}</Badge>
            <Badge variant="secondary">{alert.source}</Badge>
        </div>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem><MailCheck className="mr-2 h-4 w-4" />Mark as Read</DropdownMenuItem>
          <DropdownMenuItem><Archive className="mr-2 h-4 w-4" />Archive</DropdownMenuItem>
          <DropdownMenuItem><Snooze className="mr-2 h-4 w-4" />Snooze</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default function AlertsPage() {
  const unreadCount = alertsData.filter(a => a.status === 'unread').length;
  const archivedCount = alertsData.filter(a => a.status === 'archived').length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Alerts Inbox</CardTitle>
            <CardDescription>
              Review and manage system notifications.
            </CardDescription>
          </div>
          <Button variant="outline"><Filter className="mr-2 h-4 w-4"/>Filter</Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Tabs defaultValue="unread">
          <TabsList className="px-6">
            <TabsTrigger value="unread">Unread <Badge className="ml-2">{unreadCount}</Badge></TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="archived">Archived <Badge variant="secondary" className="ml-2">{archivedCount}</Badge></TabsTrigger>
          </TabsList>
          <TabsContent value="unread" className="m-0">
             <div className="flex flex-col">
                {alertsData.filter(a => a.status === 'unread').map(alert => (
                    <AlertCard key={alert.id} alert={alert} />
                ))}
            </div>
          </TabsContent>
          <TabsContent value="all" className="m-0">
             <div className="flex flex-col">
                {alertsData.filter(a => a.status !== 'archived').map(alert => (
                    <AlertCard key={alert.id} alert={alert} />
                ))}
            </div>
          </TabsContent>
          <TabsContent value="archived" className="m-0">
            <div className="flex flex-col">
                {alertsData.filter(a => a.status === 'archived').map(alert => (
                    <AlertCard key={alert.id} alert={alert} />
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
