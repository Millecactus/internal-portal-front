'use client'

import { AppSidebar } from "@/components/app-sidebar"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar"
import { fetchAPI } from "@/lib/api-request-utils"

import { useState, useEffect } from 'react';
import { Star, Award, CheckCircle } from 'lucide-react'; // Importation des icônes pertinentes
import Image from 'next/image';

interface UserData {
    xpHistory: { amount: number }[];
    completedQuests: {
        quest: {
            lootboxHour: number;
            _id: string;
            name: string;
            description: string;
            xpReward: number;
            badgeReward?: string;
            id: number;
            status: string;
        };
        completionDate: string;
        _id: string;
    }[];
    badges: {
        badge: {
            _id: string;
            name: string;
            description: string;
            id: number;
            imageUrl?: string;
        };
        awardedDate: string;
        _id: string;
    }[];
    level: number;
    xpForNextLevel: number;
}

interface AvailableQuest {
    _id: string;
    name: string;
    description: string;
    xpReward: number;
    badgeReward?: string;
}

export default function Page() {
    const [userData, setUserData] = useState<UserData | null>(null);
    const [availableQuests, setAvailableQuests] = useState<AvailableQuest[]>([]);

    useEffect(() => {
        async function fetchUserData() {
            try {
                const response = await fetchAPI('/levelling/');
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des données de levelling');
                }
                const data = await response.json();
                setUserData(data);
            } catch (error) {
                console.error('Erreur lors de la récupération des données de levelling:', error);
            }
        }

        async function fetchAvailableQuests() {
            try {
                const response = await fetchAPI('/levelling/available-quests');
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des quêtes disponibles');
                }
                const data = await response.json();
                setAvailableQuests(data);
            } catch (error) {
                console.error('Erreur lors de la récupération des quêtes disponibles:', error);
            }
        }

        fetchUserData();
        fetchAvailableQuests();
    }, []);

    const totalXP = userData?.xpHistory.reduce((acc, entry) => acc + entry.amount, 0) || 0;
    const completedQuestsCount = userData?.completedQuests.length || 0;
    const badgesCount = userData?.badges.length || 0;
    const level = userData?.level;
    const xpForNextLevel = userData?.xpForNextLevel;
    return (
        <SidebarProvider defaultOpen={false}>
            <AppSidebar />
            <SidebarInset>
                <header className="sticky top-0 flex shrink-0 items-center gap-2 border-b bg-background p-4">
                    <SidebarTrigger className="-ml-1" />
                    <Separator orientation="vertical" className="mr-2 h-4" />
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem className="hidden md:block">
                                <BreadcrumbLink href="#">Levelling</BreadcrumbLink>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 bg-gray-50">

                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-white rounded-lg shadow flex items-center gap-2 w-full">
                            <Star className="h-10 w-10 text-yellow-500" />
                            <div className="flex-1">
                                <p className="text-lg font-bold">Niveau {level}</p>
                                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                                    <div
                                        className="bg-primary h-2.5 rounded-full"
                                        style={{ width: `${(totalXP / (totalXP + (xpForNextLevel || 0))) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="text-sm mt-1">Progrès vers le niveau suivant : {totalXP}/{xpForNextLevel ? totalXP + xpForNextLevel : 'N/A'} XP</p>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white rounded-lg shadow flex items-center gap-2">
                            <CheckCircle className="h-10 w-10 text-green-500" />
                            <div>
                                <h3 className="text-sm font-medium">Quêtes complétées</h3>
                                <p className="text-lg font-bold">{completedQuestsCount}</p>
                            </div>

                        </div>
                        <div className="p-4 bg-white rounded-lg shadow flex items-center gap-2">
                            <Award className="h-10 w-10 text-blue-500" />
                            <div>
                                <h3 className="text-sm font-medium">Badges</h3>
                                <p className="text-lg font-bold">{badgesCount}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white rounded-lg shadow flex flex-col gap-2">
                            <h3 className="text-sm font-medium">Quêtes complétées</h3>
                            <ul className="list-disc pl-5">
                                {userData?.completedQuests.map((completedQuest, index) => (
                                    <li key={index} className="text-sm">
                                        {completedQuest.quest.name} - le {new Date(completedQuest.completionDate).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' })}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="p-4 bg-white rounded-lg shadow flex flex-col gap-2">
                            <h3 className="text-sm font-medium">Badges obtenus</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {userData?.badges.map((badge, index) => (
                                    <div key={index} className="flex items-center gap-2 p-2 bg-gray-100 rounded-lg">
                                        <Image
                                            src={badge.badge.imageUrl || "/badge.png"}
                                            alt={badge.badge.name}
                                            width={64}
                                            height={64}
                                            className="rounded-md object-cover"
                                            unoptimized={!!badge.badge.imageUrl}
                                        />
                                        <div className="flex-1">
                                            <p className="text-sm font-bold">{badge.badge.name}</p>
                                            <p className="text-xs">Obtenu le {new Date(badge.awardedDate).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: '2-digit' })}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-white rounded-lg shadow flex flex-col gap-2">
                        <h3 className="text-sm font-medium">Quêtes disponibles</h3>
                        <div className="space-y-2">
                            {availableQuests.map((quest, index) => (
                                <div key={index} className="p-4 bg-gray-100 rounded-lg shadow">
                                    <h4 className="text-md font-semibold">{quest.name}</h4>
                                    <p className="text-sm">{quest.description}</p>
                                    <p className="text-sm font-bold">XP: {quest.xpReward}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </SidebarInset>
        </SidebarProvider>
    );
}