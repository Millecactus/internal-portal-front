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
        };
        awardedDate: string;
        _id: string;
    }[];
    level: number;
    xpForNextLevel: number;
}

interface ProfileData {
    firstname: string;
    lastname: string;
    email: string;
}

export default function Page() {
    const [userData, setUserData] = useState<UserData | null>(null);
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [peopleAtOfficeToday, setPeopleAtOfficeToday] = useState<string[]>([]);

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

        async function fetchProfileData() {
            try {
                const response = await fetchAPI('/users/profile');
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des données de profil');
                }
                const data = await response.json();
                setProfileData(data);
            } catch (error) {
                console.error('Erreur lors de la récupération des données de profil:', error);
            }
        }

        async function fetchPresenceData() {
            try {
                const response = await fetchAPI('/presence/today');
                if (!response.ok) {
                    throw new Error('Erreur lors de la récupération des données de présence');
                }
                const data = await response.json();
                const officePeople = data
                    .filter((entry: { type: string }) => entry.type === 'office')
                    .map((entry: { user: { firstname: string, lastname: string } }) => `${entry.user.firstname} ${entry.user.lastname}`);
                console.log(officePeople);
                setPeopleAtOfficeToday(officePeople);
            } catch (error) {
                console.error('Erreur lors de la récupération des données de présence:', error);
            }
        }

        fetchUserData();
        fetchProfileData();
        fetchPresenceData();
    }, []);

    const totalXP = userData?.xpHistory.reduce((acc, entry) => acc + entry.amount, 0) || 0;
    const completedQuestsCount = userData?.completedQuests.length || 0;
    const badgesCount = userData?.badges.length || 0;
    const level = userData?.level;
    const xpForNextLevel = userData?.xpForNextLevel;
    return (
        <SidebarProvider
            style={
                {
                    "--sidebar-width": "50px",
                } as React.CSSProperties
            }
        >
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
                <div className="flex flex-1 flex-col gap-4 p-4">

                    <div className="grid grid-cols-1 gap-4">
                        <div className="p-4 bg-white rounded-lg shadow flex items-center gap-2 w-full">
                            <Star className="h-5 w-5 text-yellow-500" />
                            <div className="flex-1">
                                <h3 className="text-sm font-medium">Niveau</h3>
                                <p className="text-lg font-bold">{level}</p>
                                <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                                    <div
                                        className="bg-blue-600 h-2.5 rounded-full"
                                        style={{ width: `${(totalXP / (totalXP + (xpForNextLevel || 0))) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="text-sm mt-1">Progrès vers le niveau suivant : {totalXP}/{xpForNextLevel ? totalXP + xpForNextLevel : 'N/A'} XP</p>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-white rounded-lg shadow flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-500" />
                            <div>
                                <h3 className="text-sm font-medium">Quêtes complétées</h3>
                                <p className="text-lg font-bold">{completedQuestsCount}</p>
                            </div>
                        </div>
                        <div className="p-4 bg-white rounded-lg shadow flex items-center gap-2">
                            <Award className="h-5 w-5 text-blue-500" />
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
                                        {completedQuest.quest.name} - {new Date(completedQuest.completionDate).toLocaleDateString()}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="p-4 bg-white rounded-lg shadow flex flex-col gap-2">
                            <h3 className="text-sm font-medium">Badges obtenus</h3>
                            <ul className="list-disc pl-5">
                                {userData?.badges.map((badge, index) => (
                                    <li key={index} className="text-sm">
                                        {badge.badge.name} - {new Date(badge.awardedDate).toLocaleDateString()}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
                {Array.from({ length: 10 }).map((_, index) => (
                    <div
                        key={index}
                        className="aspect-video h-12 w-full rounded-lg bg-muted/50"
                    />
                ))}

            </SidebarInset>
        </SidebarProvider>
    );
}