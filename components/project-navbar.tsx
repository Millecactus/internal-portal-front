'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Users, Target, Home } from 'lucide-react';

interface ProjectNavbarProps {
    projectId: string;
    projectTitle: string;
}

export function ProjectNavbar({ projectId, projectTitle }: ProjectNavbarProps) {
    const pathname = usePathname();

    const navItems = [
        {
            href: `/admin/projects/${projectId}`,
            label: 'Vue d\'ensemble',
            icon: Home
        },
        {
            href: `/admin/projects/${projectId}/users`,
            label: 'Équipe',
            icon: Users
        },
        {
            href: `/admin/projects/${projectId}/tasks`,
            label: 'Tâches',
            icon: Target
        }
    ];

    return (
        <div className="border-b bg-background">
            <div className="px-6 py-4">
                <div className="mb-4">
                    <h1 className="text-2xl font-bold">{projectTitle}</h1>
                </div>
                <div className="flex items-center space-x-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                                )}
                            >
                                <Icon className="h-4 w-4" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
