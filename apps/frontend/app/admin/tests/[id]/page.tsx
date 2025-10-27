"use client";

import { AdminHeader } from "@/components/admin-header";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AuthGuard } from "@/components/auth-guard";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QuestionDisplay } from "@/components/ui/question-display";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { fetchAPI } from "@/lib/api-request-utils";
import { PERMISSIONS } from "@/lib/roles-utils";
import { Check, ChevronDown, ChevronDown as ChevronDownIcon, ChevronUp, Eye, Filter, Loader2, Pencil, Search, Send, SortAsc, Trash2, UserPlus } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

interface Category {
    _id: string;
    name: string;
}

interface Test {
    _id: string;
    title: string;
    description: string;
    targetJob: string;
    targetJobName: string;
    seniorityLevel: string;
    questions: any[];
    state: string;
    categories: {
        categoryId: string;
        expertiseLevel: string;
    }[];
    createdAt: string;
    updatedAt: string;
}

interface TestResult {
    _id: string;
    testId: string;
    candidateId: string;
    candidate: {
        firstName: string;
        lastName: string;
        email: string;
    };
    state: 'pending' | 'inProgress' | 'finish';
    responses?: any[];
    createdAt: string;
    updatedAt: string;
    startDate?: string;
    endDate?: string;
    score?: number;
    totalPoints?: number;
    maxScore?: number;
}

interface Contact {
    _id: string;
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    linkedin: string;
    city: string;
}

interface Candidate {
    _id: string;
    contact: Contact;
    experienceLevel: string;
    yearsOfExperience: number;
    skills: string[];
}

const STATUS_LABELS: Record<string, string> = {
    draft: "Brouillon",
    open: "Ouvert",
    closed: "Fermé",
};

const STATUS_COLORS: Record<string, string> = {
    draft: "bg-gray-200 text-gray-700",
    open: "bg-green-100 text-green-700",
    closed: "bg-red-100 text-red-700",
};

const EXPERTISE_LEVELS = [
    { label: "Débutant", value: "beginner" },
    { label: "Intermédiaire", value: "intermediate" },
    { label: "Avancé", value: "advanced" },
];

const SENIORITY_LEVELS = [
    { label: "Étudiant", value: "student" },
    { label: "Junior", value: "junior" },
    { label: "Confirmé", value: "confirmed" },
    { label: "Senior", value: "senior" },
    { label: "Expert", value: "expert" },
];

const TEST_STATE_LABELS: Record<string, string> = {
    pending: "En attente",
    inProgress: "En cours",
    finish: "Terminé",
};

const TEST_STATE_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    inProgress: "bg-blue-100 text-blue-700",
    finish: "bg-green-100 text-green-700",
};

const TEST_STATE_OPTIONS = [
    { label: "Tous les états", value: "all" },
    { label: "En attente", value: "pending" },
    { label: "En cours", value: "inProgress" },
    { label: "Terminé", value: "finish" },
];

const SORT_OPTIONS = [
    { label: "Date d'invitation (récent)", value: "invitationDate_desc" },
    { label: "Date d'invitation (ancien)", value: "invitationDate_asc" },
    { label: "Nom A-Z", value: "lastName_asc" },
    { label: "Nom Z-A", value: "lastName_desc" },
];

export default function TestDetailsPage() {
    const params = useParams();
    const testId = params.id;
    const [test, setTest] = useState<Test | null>(null);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [questions, setQuestions] = useState<any[]>([]);
    const [editQuestion, setEditQuestion] = useState<any | null>(null);
    const [openQuestionDialog, setOpenQuestionDialog] = useState(false);
    const [questionForm, setQuestionForm] = useState({
        questionType: "MCQ",
        instruction: "",
        maxScore: 1,
        possibleResponses: [{ possibleResponse: "", valid: false }],
        time: 30,
        textType: "text",
    });
    const [openAddQuestionDialog, setOpenAddQuestionDialog] = useState(false);
    const [addQuestionForm, setAddQuestionForm] = useState({
        questionType: "MCQ",
        instruction: "",
        maxScore: 1,
        possibleResponses: [{ possibleResponse: "", valid: false }],
        time: 30,
        textType: "text",
    });
    const [openGenerateDialog, setOpenGenerateDialog] = useState(false);
    const [generateForm, setGenerateForm] = useState({
        numberOfQuestions: 1,
        category: 'ALL',
    });
    const [isGenerating, setIsGenerating] = useState(false);
    const [candidates, setCandidates] = useState<TestResult[]>([]);
    const [candidatesPagination, setCandidatesPagination] = useState<any>(null);
    const [candidatesLoading, setCandidatesLoading] = useState(false);
    const [candidatesSearch, setCandidatesSearch] = useState("");
    const [candidatesPage, setCandidatesPage] = useState(1);
    const [candidatesState, setCandidatesState] = useState("all");
    const [candidatesSort, setCandidatesSort] = useState(SORT_OPTIONS[0].value);
    const [openInviteDialog, setOpenInviteDialog] = useState(false);
    const [candidatesList, setCandidatesList] = useState<Candidate[]>([]);
    const [candidatesListPagination, setCandidatesListPagination] = useState<any>(null);
    const [candidatesListPage, setCandidatesListPage] = useState(1);
    const [candidatesListSort, setCandidatesListSort] = useState("lastName_asc");
    const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
    const [newCandidate, setNewCandidate] = useState({
        contact: {
            firstname: "",
            lastname: "",
            email: "",
            phone: "",
            linkedin: "",
            city: ""
        },
        experienceLevel: "JUNIOR" as "JUNIOR" | "CONFIRMED" | "SENIOR",
        yearsOfExperience: 0,
        skills: [] as string[]
    });
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [inviteSearch, setInviteSearch] = useState("");
    const [assignedCandidatesSearch, setAssignedCandidatesSearch] = useState("");
    const [openReinviteDialog, setOpenReinviteDialog] = useState(false);
    const [selectedResultId, setSelectedResultId] = useState<string | null>(null);
    const [openViewDialog, setOpenViewDialog] = useState(false);
    const [selectedResult, setSelectedResult] = useState<TestResult | null>(null);
    const [openManualCorrectionDialog, setOpenManualCorrectionDialog] = useState(false);
    const [selectedResponse, setSelectedResponse] = useState<any>(null);
    const [correctionForm, setCorrectionForm] = useState({
        score: 0,
        comment: "",
    });
    const [totalTime, setTotalTime] = useState(0);

    // Fonctions utilitaires pour le temps total
    const calculateTotalTime = (questions: any[]) => {
        return questions.reduce((total, question) => {
            return total + (question.time || 0);
        }, 0);
    };

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;
        
        if (hours > 0) {
            return `${hours}h ${minutes}m ${remainingSeconds}s`;
        } else if (minutes > 0) {
            return `${minutes}m ${remainingSeconds}s`;
        } else {
            return `${remainingSeconds}s`;
        }
    };

    // Fonction utilitaire pour classer les catégories
    const getCategoryType = (categoryName: string): 'frontend' | 'backend' | 'other' => {
        const name = categoryName.toLowerCase();
        
        if (name.includes('front') || name.includes('frontend') || 
            name.includes('react') || name.includes('vue') || 
            name.includes('angular') || name.includes('javascript') ||
            name.includes('typescript') ||name.includes('') ||
            name.includes('css') || name.includes('html') ||
            name.includes('ui / ux') || name.includes('interface')) {
            return 'frontend';
        } else if (name.includes('back') || name.includes('backend') || 
                    name.includes('api') || name.includes('server') ||
                    name.includes('database') || name.includes('node') ||
                    name.includes('python') || name.includes('java') ||
                    name.includes('php') || name.includes('sql') ||
                    name.includes('api rest') || name.includes('test unitaires et d\'intégration java ') ||
                    name.includes('design pattern') || name.includes('docker') ||
                    name.includes('sécurité applicative') ||
                    name.includes('express') || name.includes('spring')) {
            return 'backend';
        }
        
        return 'other';
    };

    // Fonctions pour calculer les sous-scores front-end et back-end
    const calculateSubScores = (responses: any[], questions: any[], test: Test) => {
        console.log('=== DEBUG calculateSubScores ===');
        console.log('responses:', responses);
        console.log('questions:', questions);
        console.log('test:', test);
        console.log('categories:', categories);
        
        if (!responses || !questions || !test) {
            console.log('Données manquantes - retour de valeurs par défaut');
            return { frontend: 0, backend: 0, frontendMax: 0, backendMax: 0 };
        }

        let backendScore = 0;
        let backendMax = 0;

        // Debug: collecter les noms de catégories pour diagnostic
        const categoryNames = new Set<string>();

        responses.forEach((response, index) => {
            console.log(`\n--- Traitement réponse ${index + 1} ---`);
            console.log('response.questionId:', response.questionId);
            
            const question = questions.find(q => q._id === response.questionId);
            console.log('question trouvée:', question);
            if (!question) {
                console.log('Question non trouvée pour response.questionId:', response.questionId);
                return;
            }

            // Trouver la catégorie de la question via les catégories du test
            // Puisque test.categories contient les catégories associées au test
            // et que toutes les questions du test partagent ces catégories,
            // on va utiliser une approche différente
            
            // Pour l'instant, on va classer toutes les questions C# comme backend
            // car c'est un test C# (backend)
            const isBackendQuestion = question.instruction.toLowerCase().includes('c#') || 
                                    question.instruction.toLowerCase().includes('.net') ||
                                    question.instruction.toLowerCase().includes('api') ||
                                    question.instruction.toLowerCase().includes('rest') ||
                                    question.instruction.toLowerCase().includes('grpc') ||
                                    question.instruction.toLowerCase().includes('websocket') ||
                                    question.instruction.toLowerCase().includes('rabbitmq') ||
                                    question.instruction.toLowerCase().includes('nservicebus');
            
            console.log('Question C#/Backend détectée:', isBackendQuestion);
            
            // Pour simplifier, on considère que toutes les questions de ce test C# sont backend
            const categoryType = isBackendQuestion ? 'backend' : 'other';
            const score = response.score || 0;
            const maxScore = question.maxScore || 0;

            // Debug: afficher la classification de chaque question
            console.log(`Question: "${question.instruction.substring(0, 50)}..." -> Type: ${categoryType}`);
            console.log(`Score: ${score}/${maxScore}`);

            if (categoryType === 'backend') {
                backendScore += score;
                backendMax += maxScore;
                console.log('Ajouté au backend');
            } else {
                console.log('Question non classée (other)');
            }
        });

        // Debug: afficher les catégories trouvées
        if (categoryNames.size > 0) {
            console.log('Catégories trouvées dans le test:', Array.from(categoryNames));
        }

        return { frontend: 0, backend: backendScore, frontendMax: 0, backendMax };
    };

    const formatSubScore = (score: number, maxScore: number) => {
        if (maxScore === 0) return "0%";
        return `${Math.round((score / maxScore) * 100)}%`;
    };

    // useEffect pour calculer le temps total
    useEffect(() => {
        if (questions && questions.length > 0) {
            const total = calculateTotalTime(questions);
            setTotalTime(total);
        }
    }, [questions]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Récupérer le test et les questions associées
                const res = await fetchAPI(`/exams/test/${testId}`);
                const data = await res.json();
                setTest(data.test);
                setQuestions(data.questions || []);
                // Récupérer toutes les catégories
                const categoriesRes = await fetchAPI("/exams/categories");
                const categoriesData = await categoriesRes.json();
                setCategories(categoriesData.array || []);
            } catch (e) {
                setError("Erreur lors du chargement des données");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [testId]);

    const handleOpenEditQuestion = (question: any) => {
        setEditQuestion(question);
        setQuestionForm({
            questionType: question.questionType,
            instruction: question.instruction,
            maxScore: question.maxScore,
            possibleResponses: question.possibleResponses && question.questionType === "MCQ" ? question.possibleResponses : [{ possibleResponse: "", valid: false }],
            time: question.time,
            textType: question.textType || "text",
        });
        setOpenQuestionDialog(true);
    };

    const fetchQuestions = async (testId: string) => {
        const res = await fetchAPI(`/exams/test/${testId}`);
        const data = await res.json();
        setTest(data.test);
        setQuestions(data.questions || []);
    };

    const handleEditQuestion = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editQuestion) return;
        await fetchAPI(`/exams/test/modifyQuestion/${editQuestion._id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                instruction: questionForm.instruction,
                maxScore: questionForm.maxScore,
                time: questionForm.time,
                textType: questionForm.textType,
                possibleResponses: questionForm.questionType === "MCQ" ? questionForm.possibleResponses : undefined,
            }),
        });
        setOpenQuestionDialog(false);
        fetchQuestions(testId as string);
    };

    const handleAddQuestion = async (e: React.FormEvent) => {
        e.preventDefault();
        await fetchAPI(`/exams/test/addCustomQuestion/${testId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                questionType: addQuestionForm.questionType,
                instruction: addQuestionForm.instruction,
                maxScore: addQuestionForm.maxScore,
                time: addQuestionForm.time,
                textType: addQuestionForm.textType,
                possibleResponses: addQuestionForm.questionType === "MCQ" ? addQuestionForm.possibleResponses : undefined,
            }),
        });
        setOpenAddQuestionDialog(false);
        setAddQuestionForm({
            questionType: "MCQ",
            instruction: "",
            maxScore: 1,
            possibleResponses: [{ possibleResponse: "", valid: false }],
            time: 30,
            textType: "text",
        });
        fetchQuestions(testId as string);
    };

    const handleDeleteQuestion = async (questionId: string) => {
        await fetchAPI(`/exams/test/question/${testId}/${questionId}`, {
            method: "DELETE",
        });
        fetchQuestions(testId as string);
    };

    const handleGenerateQuestions = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsGenerating(true);
        try {
            await fetchAPI(`/exams/test/generateQuestions/${testId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    numberOfQuestions: generateForm.numberOfQuestions,
                    category: generateForm.category,
                }),
            });
            setOpenGenerateDialog(false);
            setGenerateForm({ numberOfQuestions: 1, category: 'ALL' });
            fetchQuestions(testId as string);
        } catch (error) {
            console.error('Erreur lors de la génération des questions:', error);
        } finally {
            setIsGenerating(false);
        }
    };

    const fetchCandidates = async (params: { page?: number; search?: string; state?: string; sort?: string } = {}) => {
        setCandidatesLoading(true);
        try {
            const query = new URLSearchParams({
                page: String(params.page || candidatesPage),
                search: params.search ?? assignedCandidatesSearch,
                sortBy: (params.sort ?? candidatesSort).split("_")[0],
                sortOrder: (params.sort ?? candidatesSort).split("_")[1],
                ...(params.state && params.state !== "all" ? { state: params.state } : {}),
            });
            const res = await fetchAPI(`/exams/test/${testId}/candidates?${query.toString()}`);
            const data = await res.json();
            setCandidates(data.data);
            setCandidatesPagination(data.pagination);
        } catch (e) {
            setCandidates([]);
            setCandidatesPagination(null);
        } finally {
            setCandidatesLoading(false);
        }
    };

    useEffect(() => {
        fetchCandidates({ page: 1, search: assignedCandidatesSearch, state: candidatesState, sort: candidatesSort });
    }, [assignedCandidatesSearch, candidatesState, candidatesSort]);

    useEffect(() => {
        fetchCandidates({ page: candidatesPage, search: assignedCandidatesSearch, state: candidatesState, sort: candidatesSort });
    }, [candidatesPage]);

    const searchCandidates = async (search: string) => {
        try {
            const query = new URLSearchParams({
                page: String(candidatesListPage),
                search: search,
                sortBy: candidatesListSort.split("_")[0],
                sortOrder: candidatesListSort.split("_")[1],
            });
            const res = await fetchAPI(`/exams-candidate?${query.toString()}`);
            const data = await res.json();
            setCandidatesList(data.data || []);
            setCandidatesListPagination(data.pagination);
        } catch (e) {
            setCandidatesList([]);
            setCandidatesListPagination(null);
        }
    };

    useEffect(() => {
        if (inviteSearch) {
            const timeout = setTimeout(() => {
                searchCandidates(inviteSearch);
            }, 300);
            return () => clearTimeout(timeout);
        } else {
            setCandidatesList([]);
            setCandidatesListPagination(null);
        }
    }, [inviteSearch, candidatesListPage, candidatesListSort]);

    const handleInviteCandidate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            let candidateId = selectedCandidate?._id;

            if (isAddingNew) {
                // Créer un nouveau candidat et l'inviter au test
                const res = await fetchAPI("/candidate-admin", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(newCandidate),
                });
                const data = await res.json();
                candidateId = data._id;
            }

            if (candidateId) {
                // Inviter le candidat au test (nouvelle route)
                await fetchAPI(`/exams/invite`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ candidateId, testId }),
                });
                setOpenInviteDialog(false);
                setInviteSearch("");
                setSelectedCandidate(null);
                setNewCandidate({
                    contact: {
                        firstname: "",
                        lastname: "",
                        email: "",
                        phone: "",
                        linkedin: "",
                        city: ""
                    },
                    experienceLevel: "JUNIOR" as "JUNIOR" | "CONFIRMED" | "SENIOR",
                    yearsOfExperience: 0,
                    skills: []
                });
                setIsAddingNew(false);
                fetchCandidates(); // Rafraîchir la liste des candidats
            }
        } catch (e) {
            console.error("Erreur lors de l'invitation du candidat:", e);
        }
    };

    const handleOpenReinvite = (resultId: string) => {
        setSelectedResultId(resultId);
        setOpenReinviteDialog(true);
    };

    const handleReinvite = async () => {
        if (!selectedResultId) return;

        try {
            await fetchAPI(`/exams/reinvite/${selectedResultId}`, {
                method: "POST",
            });
            setOpenReinviteDialog(false);
            setSelectedResultId(null);
        } catch (e) {
            console.error("Erreur lors de la réinvitation:", e);
        }
    };

    const handleOpenView = (result: TestResult) => {
        setSelectedResult(result);
        setOpenViewDialog(true);
    };

    const handleOpenManualCorrection = (response: any, question: any) => {
        setSelectedResponse(response);
        setCorrectionForm({
            score: response.score || 0,
            comment: response.comment || "",
        });
        setOpenManualCorrectionDialog(true);
    };

    const handleManualCorrection = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedResult || !selectedResponse) return;

        try {
            const res = await fetchAPI(`/exams/result/${selectedResult._id}/response/${selectedResponse.questionId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    score: correctionForm.score,
                    comment: correctionForm.comment,
                }),
            });
            const data = await res.json();

            // Mettre à jour le résultat localement
            if (selectedResult.responses) {
                const updatedResponses = selectedResult.responses.map((r: any) =>
                    r.questionId === selectedResponse.questionId
                        ? { ...r, score: correctionForm.score, comment: correctionForm.comment }
                        : r
                );
                setSelectedResult({
                    ...selectedResult,
                    responses: updatedResponses,
                    score: data.scoreGlobal,
                });
            }

            setOpenManualCorrectionDialog(false);
        } catch (error) {
            console.error("Erreur lors de la correction manuelle:", error);
        }
    };

    const handleMoveQuestion = async (questionId: string, direction: 'up' | 'down') => {
        if (!test) return;

        try {
            // Trouver l'index de la question à déplacer
            const currentIndex = test.questions.findIndex(q => q.questionId === questionId);

            if (currentIndex === -1) return;

            // Calculer le nouvel index
            let newIndex;
            if (direction === 'up' && currentIndex > 0) {
                newIndex = currentIndex - 1;
            } else if (direction === 'down' && currentIndex < test.questions.length - 1) {
                newIndex = currentIndex + 1;
            } else {
                return; // Impossible de déplacer
            }

            // Créer un nouveau tableau avec les questions réordonnées
            const reorderedQuestions = [...test.questions];
            const questionToMove = reorderedQuestions[currentIndex];

            // Supprimer la question de sa position actuelle
            reorderedQuestions.splice(currentIndex, 1);

            // Insérer la question à sa nouvelle position
            reorderedQuestions.splice(newIndex, 0, questionToMove);

            // Mettre à jour les propriétés order pour toutes les questions
            reorderedQuestions.forEach((question, index) => {
                question.order = index;
            });

            const res = await fetchAPI(`/exams/test/${testId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...test,
                    questions: reorderedQuestions
                }),
            });
            const data = await res.json();

            // Mettre à jour le test avec le nouvel ordre des questions
            if (data.test && data.test.questions) {
                setTest(data.test);
            }

            // Rafraîchir aussi les questions si elles sont retournées
            if (data.questions) {
                setQuestions(data.questions);
            } else {
                fetchQuestions(testId as string);
            }
        } catch (error) {
            console.error("Erreur lors du déplacement de la question:", error);
        }
    };

    const handleDeleteTestResult = async (resultId: string) => {
        try {
            await fetchAPI(`/exams/result/${resultId}`, {
                method: "DELETE",
            });
            fetchCandidates(); // Rafraîchir la liste des candidats
        } catch (error) {
            console.error("Erreur lors de la suppression du résultat:", error);
        }
    };

    if (loading) return <div className="p-6">Chargement...</div>;
    if (error) return <div className="p-6 text-red-600">{error}</div>;
    if (!test) return <div className="p-6">Test non trouvé</div>;

    return (
        <div className="h-screen flex overflow-hidden">
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_TESTS_ACCESS]}>
                <SidebarProvider>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Tests", href: "/admin/tests" },
                                { label: test.title, href: `/admin/tests/${testId}` }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>{test.title}</CardTitle>
                                </CardHeader>
                                <div className="p-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <h2 className="text-lg font-semibold mb-4">Informations générales</h2>
                                            <dl className="space-y-4">
                                                <div>
                                                    <dt className="text-sm font-medium text-muted-foreground">Titre</dt>
                                                    <dd className="mt-1 text-sm text-foreground">{test.title}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm font-medium text-muted-foreground">Description</dt>
                                                    <dd className="mt-1 text-sm text-foreground">{test.description}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm font-medium text-muted-foreground">Métier ciblé</dt>
                                                    <dd className="mt-1 text-sm text-foreground">{test.targetJobName}</dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm font-medium text-muted-foreground">Temps total</dt>
                                                    <dd className="mt-1 text-sm text-foreground">
                                                        {formatTime(totalTime)}
                                                    </dd>
                                                    </div>
                                                <div>
                                                    <dt className="text-sm font-medium text-muted-foreground">Niveau</dt>
                                                    <dd className="mt-1 text-sm text-foreground">
                                                        {SENIORITY_LEVELS.find(lvl => lvl.value === test.seniorityLevel)?.label || test.seniorityLevel}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm font-medium text-gray-500">État</dt>
                                                    <dd className="mt-1">
                                                        <span className={`px-2 py-1 text-xs font-semibold rounded ${STATUS_COLORS[test.state] || "bg-muted text-muted-foreground"}`}>
                                                            {STATUS_LABELS[test.state] || test.state}
                                                        </span>
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm font-medium text-muted-foreground">Date de création</dt>
                                                    <dd className="mt-1 text-sm text-foreground">
                                                        {new Date(test.createdAt).toLocaleDateString()}
                                                    </dd>
                                                </div>
                                                <div>
                                                    <dt className="text-sm font-medium text-muted-foreground">Dernière modification</dt>
                                                    <dd className="mt-1 text-sm text-foreground">
                                                        {new Date(test.updatedAt).toLocaleDateString()}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </div>
                                        <div>
                                            <h2 className="text-lg font-semibold mb-4">Catégories</h2>
                                            {test.categories && test.categories.length > 0 ? (
                                                <ul className="space-y-2">
                                                    {test.categories.map((cat) => {
                                                        const category = categories.find(c => c._id === cat.categoryId);
                                                        return (
                                                            <li key={cat.categoryId} className="flex items-center gap-2 text-sm">
                                                                <span className="font-medium">{category?.name || "Catégorie inconnue"}</span>
                                                                <span className="text-muted-foreground">
                                                                    ({EXPERTISE_LEVELS.find(lvl => lvl.value === cat.expertiseLevel)?.label || cat.expertiseLevel})
                                                                </span>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            ) : (
                                                <p className="text-sm text-muted-foreground">Aucune catégorie associée</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Candidats</CardTitle>
                                    <Button onClick={() => setOpenInviteDialog(true)}>
                                        <UserPlus className="w-4 h-4 mr-2" />
                                        Inviter un candidat
                                    </Button>
                                </CardHeader>
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
                                        <div className="flex flex-1 items-center gap-2">
                                            <Input
                                                placeholder="Rechercher un candidat..."
                                                value={assignedCandidatesSearch}
                                                onChange={e => { setAssignedCandidatesSearch(e.target.value); setCandidatesPage(1); }}
                                                className="max-w-xs"
                                            />
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="outline" className="gap-2">
                                                        <Filter className="w-4 h-4" />
                                                        {TEST_STATE_OPTIONS.find(opt => opt.value === candidatesState)?.label}
                                                        <ChevronDown className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="start">
                                                    <DropdownMenuLabel>Filtrer par état</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    {TEST_STATE_OPTIONS.map(opt => (
                                                        <DropdownMenuItem key={opt.value} onClick={() => { setCandidatesState(opt.value); setCandidatesPage(1); }}>
                                                            {opt.label}
                                                            {candidatesState === opt.value && <Check className="ml-auto w-4 h-4 text-primary" />}
                                                        </DropdownMenuItem>
                                                    ))}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="outline" className="gap-2">
                                                        <SortAsc className="w-4 h-4" />
                                                        {SORT_OPTIONS.find(opt => opt.value === candidatesSort)?.label}
                                                        <ChevronDown className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="start">
                                                    <DropdownMenuLabel>Trier par</DropdownMenuLabel>
                                                    <DropdownMenuSeparator />
                                                    {SORT_OPTIONS.map(opt => (
                                                        <DropdownMenuItem key={opt.value} onClick={() => { setCandidatesSort(opt.value); setCandidatesPage(1); }}>
                                                            {opt.label}
                                                            {candidatesSort === opt.value && <Check className="ml-auto w-4 h-4 text-primary" />}
                                                        </DropdownMenuItem>
                                                    ))}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                    <div className="bg-card rounded-lg shadow border border-border">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead className="font-bold px-4 py-3">Candidat</TableHead>
                                                    <TableHead className="font-bold px-4 py-3">Email</TableHead>
                                                    <TableHead className="font-bold px-4 py-3">Date d'invitation</TableHead>
                                                    <TableHead className="font-bold px-4 py-3">Date de début</TableHead>
                                                    <TableHead className="font-bold px-4 py-3">Date de fin</TableHead>
                                                    <TableHead className="font-bold px-4 py-3">Score</TableHead>
                                                    <TableHead className="font-bold px-4 py-3">État</TableHead>
                                                    <TableHead className="font-bold px-4 py-3 text-right">Actions</TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {candidatesLoading ? (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="text-center py-8">Chargement...</TableCell>
                                                    </TableRow>
                                                ) : candidates.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell colSpan={8} className="text-center py-8">Aucun candidat trouvé</TableCell>
                                                    </TableRow>
                                                ) : (
                                                    candidates.map(candidate => (
                                                        <TableRow key={candidate._id}>
                                                            <TableCell className="px-4 py-3">
                                                                {candidate.candidate?.firstName} {candidate.candidate?.lastName}
                                                            </TableCell>
                                                            <TableCell className="px-4 py-3">{candidate.candidate?.email}</TableCell>
                                                            <TableCell className="px-4 py-3">
                                                                {candidate.createdAt ? new Date(candidate.createdAt).toLocaleDateString() : "-"}
                                                            </TableCell>
                                                            <TableCell className="px-4 py-3">
                                                                {candidate.startDate ? new Date(candidate.startDate).toLocaleDateString() : "-"}
                                                            </TableCell>
                                                            <TableCell className="px-4 py-3">
                                                                {candidate.endDate ? new Date(candidate.endDate).toLocaleDateString() : "-"}
                                                            </TableCell>
                                                            <TableCell className="px-4 py-3">
                                                                {candidate.score !== undefined && candidate.maxScore !== undefined ? (
                                                                    <div className="space-y-1">
                                                                        <div className="font-medium">
                                                                            {Math.ceil((candidate.score / candidate.maxScore) * 100)}%
                                                                            <span className="text-xs text-muted-foreground ml-1">
                                                                                ({candidate.score} sur {candidate.maxScore})
                                                                            </span>
                                                                        </div>
                                                                        {(() => {
                                                                            console.log('=== DEBUG affichage sous-scores ===');
                                                                            console.log('candidate:', candidate);
                                                                            console.log('candidate.responses:', candidate.responses);
                                                                            console.log('questions length:', questions.length);
                                                                            console.log('test:', test);
                                                                            
                                                                            const subScores = calculateSubScores(candidate.responses || [], questions, test);
                                                                            console.log('subScores calculés:', subScores);
                                                                            
                                                                            return (
                                                                                <div className="text-xs text-muted-foreground space-y-0.5">
                                                                                    <div>Front-end: {formatSubScore(subScores.frontend, subScores.frontendMax)}</div>
                                                                                    <div>Back-end: {formatSubScore(subScores.backend, subScores.backendMax)}</div>
                                                                                </div>
                                                                            );
                                                                        })()}
                                                                    </div>
                                                                ) : "-"}
                                                            </TableCell>
                                                            <TableCell className="px-4 py-3">
                                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${TEST_STATE_COLORS[candidate.state]}`}>
                                                                    {TEST_STATE_LABELS[candidate.state]}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="px-4 py-3 text-right">
                                                                <div className="flex justify-end gap-2">
                                                                    {candidate.state !== "finish" && (
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleOpenReinvite(candidate._id)}
                                                                            title="Renvoyer l'invitation"
                                                                        >
                                                                            <Send className="w-4 h-4" />
                                                                        </Button>
                                                                    )}
                                                                    {candidate.state === "finish" && (
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleOpenView(candidate)}
                                                                            title="Visualiser le détail du test"
                                                                        >
                                                                            <Eye className="w-4 h-4" />
                                                                        </Button>
                                                                    )}
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        onClick={() => handleDeleteTestResult(candidate._id)}
                                                                        title="Supprimer le résultat"
                                                                        className="text-red-600 hover:text-red-700"
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                    {candidatesPagination && (
                                        <div className="flex justify-center items-center mt-6 gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCandidatesPage(candidatesPage - 1)}
                                                disabled={candidatesPage <= 1}
                                            >
                                                Précédent
                                            </Button>
                                            <span className="text-sm">
                                                Page {candidatesPagination.currentPage} / {candidatesPagination.totalPages}
                                            </span>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setCandidatesPage(candidatesPage + 1)}
                                                disabled={!candidatesPagination.hasNextPage}
                                            >
                                                Suivant
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            </Card>

                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Questions associées</CardTitle>
                                    <div className="flex gap-2">
                                        <Button onClick={() => setOpenAddQuestionDialog(true)}>
                                            + Ajouter une question
                                        </Button>
                                        <Button variant="outline" onClick={() => setOpenGenerateDialog(true)}>
                                            Générer des questions
                                        </Button>
                                    </div>
                                </CardHeader>
                                <div className="p-6">
                                    {test.questions && test.questions.length > 0 && questions.length > 0 ? (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full divide-y divide-border">
                                                <thead>
                                                    <tr>
                                                        <th className="px-4 py-2 text-left text-xs font-bold text-muted-foreground">Énoncé</th>
                                                        <th className="px-4 py-2 text-left text-xs font-bold text-muted-foreground">Type</th>
                                                        <th className="px-4 py-2 text-left text-xs font-bold text-muted-foreground">Score max</th>
                                                        <th className="px-4 py-2 text-left text-xs font-bold text-muted-foreground">Temps imparti (s)</th>
                                                        <th className="px-4 py-2 text-center text-xs font-bold text-muted-foreground">Ordre</th>
                                                        <th className="px-4 py-2 text-right text-xs font-bold text-muted-foreground">Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="bg-card divide-y divide-border">
                                                    {test.questions.map((q: any, idx: number) => {
                                                        const question = questions.find(qq => qq._id === q.questionId);
                                                        return question ? (
                                                            <tr key={question._id}>
                                                                <td className="px-4 py-2 font-medium">
                                                                    <div>
                                                                        <div className="mb-2">
                                                                            <QuestionDisplay content={question.instruction || '-'} />
                                                                        </div>
                                                                        {question.questionType === 'MCQ' && question.possibleResponses && question.possibleResponses.length > 0 && (
                                                                            <div className="text-sm text-muted-foreground space-y-1">
                                                                                <div className="font-medium text-xs text-foreground mb-1">Réponses possibles :</div>
                                                                                {question.possibleResponses.map((response: any, responseIdx: number) => (
                                                                                    <div key={responseIdx} className="flex items-center gap-2">
                                                                                        <span className={`w-2 h-2 rounded-full ${response.valid ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                                                                        <span className={response.valid ? 'text-green-600 font-medium' : ''}>
                                                                                            <QuestionDisplay content={response.possibleResponse} />
                                                                                            {response.valid && <span className="ml-1 text-xs">(Bonne réponse)</span>}
                                                                                        </span>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-2">{question.questionType || '-'}</td>
                                                                <td className="px-4 py-2">{question.maxScore ?? '-'}</td>
                                                                <td className="px-4 py-2">{question.time ?? '-'}</td>
                                                                <td className="px-4 py-2 text-center">
                                                                    <div className="flex flex-col gap-1">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            aria-label="Monter la question"
                                                                            onClick={() => handleMoveQuestion(question._id, 'up')}
                                                                            disabled={idx === 0}
                                                                            className="h-6 w-6"
                                                                        >
                                                                            <ChevronUp className="w-3 h-3" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            aria-label="Descendre la question"
                                                                            onClick={() => handleMoveQuestion(question._id, 'down')}
                                                                            disabled={idx === test.questions.length - 1}
                                                                            className="h-6 w-6"
                                                                        >
                                                                            <ChevronDownIcon className="w-3 h-3" />
                                                                        </Button>
                                                                    </div>
                                                                </td>
                                                                <td className="px-4 py-2 text-right">
                                                                    <Button variant="ghost" size="icon" aria-label="Éditer" onClick={() => handleOpenEditQuestion(question)}>
                                                                        <Pencil className="w-4 h-4" />
                                                                    </Button>
                                                                    <Button variant="ghost" size="icon" aria-label="Supprimer" onClick={() => handleDeleteQuestion(question._id)}>
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </td>
                                                            </tr>
                                                        ) : null;
                                                    })}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-500">Aucune question associée à ce test.</p>
                                    )}
                                </div>
                            </Card>
                        </div>
                    </SidebarInset>

                    {/* Popin modification question */}
                    <Dialog open={openQuestionDialog} onOpenChange={setOpenQuestionDialog}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Modifier une question</DialogTitle>
                            </DialogHeader>
                            <form className="space-y-4" onSubmit={handleEditQuestion}>
                                <div>
                                    <label className="block mb-1 font-medium">Type de question</label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={questionForm.questionType}
                                        onChange={e => {
                                            const newType = e.target.value;
                                            setQuestionForm(f => ({
                                                ...f,
                                                questionType: newType,
                                                textType: newType === "MCQ" ? "text" : f.textType
                                            }));
                                        }}
                                    >
                                        <option value="MCQ">QCM</option>
                                        <option value="free question">Question libre</option>
                                        <option value="exercice">Exercice</option>
                                    </select>
                                </div>
                                {(questionForm.questionType === "free question" || questionForm.questionType === "exercice") && (
                                    <div>
                                        <label className="block mb-1 font-medium">Type d'entrée</label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            value={questionForm.textType}
                                            onChange={e => setQuestionForm(f => ({ ...f, textType: e.target.value }))}
                                        >
                                            <option value="text">Texte</option>
                                            <option value="code">Code</option>
                                        </select>
                                    </div>
                                )}
                                <div>
                                    <label className="block mb-1 font-medium">Énoncé</label>
                                    <Input
                                        value={questionForm.instruction}
                                        onChange={e => setQuestionForm(f => ({ ...f, instruction: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <label className="block mb-1 font-medium">Score max</label>
                                        <Input
                                            type="number"
                                            value={questionForm.maxScore}
                                            onChange={e => setQuestionForm(f => ({ ...f, maxScore: Number(e.target.value) }))}
                                            min={1}
                                            required
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="block mb-1 font-medium">Temps (secondes)</label>
                                        <Input
                                            type="number"
                                            value={questionForm.time}
                                            onChange={e => setQuestionForm(f => ({ ...f, time: Number(e.target.value) }))}
                                            min={1}
                                            required
                                        />
                                    </div>
                                </div>
                                {questionForm.questionType === "MCQ" && (
                                    <div>
                                        <label className="block mb-1 font-medium">Choix possibles</label>
                                        {questionForm.possibleResponses.map((resp, idx) => (
                                            <div key={idx} className="flex gap-2 mb-2 items-center">
                                                <Input
                                                    className="flex-1"
                                                    placeholder={`Choix ${idx + 1}`}
                                                    value={resp.possibleResponse}
                                                    onChange={e => setQuestionForm(f => {
                                                        const arr = [...f.possibleResponses];
                                                        arr[idx].possibleResponse = e.target.value;
                                                        return { ...f, possibleResponses: arr };
                                                    })}
                                                    required
                                                />
                                                <input
                                                    type="checkbox"
                                                    checked={resp.valid}
                                                    onChange={e => setQuestionForm(f => {
                                                        const arr = [...f.possibleResponses];
                                                        arr[idx].valid = e.target.checked;
                                                        return { ...f, possibleResponses: arr };
                                                    })}
                                                />
                                                <span className="text-xs">Bonne réponse</span>
                                                <Button type="button" size="sm" variant="outline" onClick={() => setQuestionForm(f => ({ ...f, possibleResponses: f.possibleResponses.filter((_, i) => i !== idx) }))}>Supprimer</Button>
                                            </div>
                                        ))}
                                        <Button type="button" size="sm" onClick={() => setQuestionForm(f => ({ ...f, possibleResponses: [...f.possibleResponses, { possibleResponse: "", valid: false }] }))}>Ajouter un choix</Button>
                                    </div>
                                )}
                                <DialogFooter>
                                    <Button type="submit">Enregistrer</Button>
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline">Annuler</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>

                    {/* Popin ajout question */}
                    <Dialog open={openAddQuestionDialog} onOpenChange={setOpenAddQuestionDialog}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Ajouter une question</DialogTitle>
                            </DialogHeader>
                            <form className="space-y-4" onSubmit={handleAddQuestion}>
                                <div>
                                    <label className="block mb-1 font-medium">Type de question</label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={addQuestionForm.questionType}
                                        onChange={e => {
                                            const newType = e.target.value;
                                            setAddQuestionForm(f => ({
                                                ...f,
                                                questionType: newType,
                                                textType: newType === "MCQ" ? "text" : f.textType
                                            }));
                                        }}
                                    >
                                        <option value="MCQ">QCM</option>
                                        <option value="free question">Question libre</option>
                                        <option value="exercice">Exercice</option>
                                    </select>
                                </div>
                                {(addQuestionForm.questionType === "free question" || addQuestionForm.questionType === "exercice") && (
                                    <div>
                                        <label className="block mb-1 font-medium">Type d'entrée</label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            value={addQuestionForm.textType}
                                            onChange={e => setAddQuestionForm(f => ({ ...f, textType: e.target.value }))}
                                        >
                                            <option value="text">Texte</option>
                                            <option value="code">Code</option>
                                        </select>
                                    </div>
                                )}
                                <div>
                                    <label className="block mb-1 font-medium">Énoncé</label>
                                    <Input
                                        value={addQuestionForm.instruction}
                                        onChange={e => setAddQuestionForm(f => ({ ...f, instruction: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <div className="flex-1">
                                        <label className="block mb-1 font-medium">Score max</label>
                                        <Input
                                            type="number"
                                            value={addQuestionForm.maxScore}
                                            onChange={e => setAddQuestionForm(f => ({ ...f, maxScore: Number(e.target.value) }))}
                                            min={1}
                                            required
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <label className="block mb-1 font-medium">Temps (secondes)</label>
                                        <Input
                                            type="number"
                                            value={addQuestionForm.time}
                                            onChange={e => setAddQuestionForm(f => ({ ...f, time: Number(e.target.value) }))}
                                            min={1}
                                            required
                                        />
                                    </div>
                                </div>
                                {addQuestionForm.questionType === "MCQ" && (
                                    <div>
                                        <label className="block mb-1 font-medium">Choix possibles</label>
                                        {addQuestionForm.possibleResponses.map((resp, idx) => (
                                            <div key={idx} className="flex gap-2 mb-2 items-center">
                                                <Input
                                                    className="flex-1"
                                                    placeholder={`Choix ${idx + 1}`}
                                                    value={resp.possibleResponse}
                                                    onChange={e => setAddQuestionForm(f => {
                                                        const arr = [...f.possibleResponses];
                                                        arr[idx].possibleResponse = e.target.value;
                                                        return { ...f, possibleResponses: arr };
                                                    })}
                                                    required
                                                />
                                                <input
                                                    type="checkbox"
                                                    checked={resp.valid}
                                                    onChange={e => setAddQuestionForm(f => {
                                                        const arr = [...f.possibleResponses];
                                                        arr[idx].valid = e.target.checked;
                                                        return { ...f, possibleResponses: arr };
                                                    })}
                                                />
                                                <span className="text-xs">Bonne réponse</span>
                                                <Button type="button" size="sm" variant="outline" onClick={() => setAddQuestionForm(f => ({ ...f, possibleResponses: f.possibleResponses.filter((_, i) => i !== idx) }))}>Supprimer</Button>
                                            </div>
                                        ))}
                                        <Button type="button" size="sm" onClick={() => setAddQuestionForm(f => ({ ...f, possibleResponses: [...f.possibleResponses, { possibleResponse: "", valid: false }] }))}>Ajouter un choix</Button>
                                    </div>
                                )}
                                <DialogFooter>
                                    <Button type="submit">Ajouter</Button>
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline">Annuler</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>

                    {/* Popin génération de questions */}
                    <Dialog open={openGenerateDialog} onOpenChange={setOpenGenerateDialog}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Générer des questions</DialogTitle>
                            </DialogHeader>
                            <form className="space-y-4" onSubmit={handleGenerateQuestions}>
                                <div>
                                    <label className="block mb-1 font-medium">Nombre de questions à générer</label>
                                    <Input
                                        type="number"
                                        min={1}
                                        value={generateForm.numberOfQuestions}
                                        onChange={e => setGenerateForm(f => ({ ...f, numberOfQuestions: Number(e.target.value) }))}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block mb-1 font-medium">Catégorie</label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={generateForm.category}
                                        onChange={e => setGenerateForm(f => ({ ...f, category: e.target.value }))}
                                    >
                                        <option value="ALL">Toutes les catégories</option>
                                        {test.categories && test.categories.map(cat => (
                                            <option key={cat.categoryId} value={cat.categoryId}>
                                                {categories.find(c => c._id === cat.categoryId)?.name || cat.categoryId}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <DialogFooter>
                                    <Button type="submit" disabled={isGenerating}>
                                        {isGenerating ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Génération en cours...
                                            </>
                                        ) : (
                                            "Générer"
                                        )}
                                    </Button>
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline" disabled={isGenerating}>Annuler</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>

                    {/* Popin d'invitation de candidat */}
                    <Dialog open={openInviteDialog} onOpenChange={setOpenInviteDialog}>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Inviter un candidat</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleInviteCandidate} className="space-y-4">
                                {!isAddingNew ? (
                                    <>
                                        <div>
                                            <label className="block mb-1 font-medium">Rechercher un candidat</label>
                                            <div className="relative">
                                                <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                                                <Input
                                                    placeholder="Rechercher par nom ou email..."
                                                    value={inviteSearch}
                                                    onChange={e => setInviteSearch(e.target.value)}
                                                    className="pl-8"
                                                />
                                            </div>
                                            {candidatesList.length > 0 && (
                                                <div className="mt-2 max-h-48 overflow-y-auto border rounded">
                                                    {candidatesList.map(candidate => (
                                                        <div
                                                            key={candidate._id}
                                                            className={`p-2 cursor-pointer hover:bg-accent ${selectedCandidate?._id === candidate._id ? "bg-accent" : ""
                                                                }`}
                                                            onClick={() => setSelectedCandidate(candidate)}
                                                        >
                                                            <div className="font-medium">{candidate.contact.firstname} {candidate.contact.lastname}</div>
                                                            <div className="text-sm text-gray-500">{candidate.contact.email}</div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                            {candidatesListPagination && candidatesListPagination.totalPages > 1 && (
                                                <div className="flex justify-center items-center mt-4 gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCandidatesListPage(p => p - 1)}
                                                        disabled={candidatesListPage <= 1}
                                                    >
                                                        Précédent
                                                    </Button>
                                                    <span className="text-sm">
                                                        Page {candidatesListPagination.currentPage} / {candidatesListPagination.totalPages}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCandidatesListPage(p => p + 1)}
                                                        disabled={!candidatesListPagination.hasNextPage}
                                                    >
                                                        Suivant
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-center">
                                            <span className="text-sm text-gray-500">ou</span>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => setIsAddingNew(true)}
                                        >
                                            <UserPlus className="w-4 h-4 mr-2" />
                                            Ajouter un nouveau candidat
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="firstname">Prénom</Label>
                                            <Input
                                                id="firstname"
                                                value={newCandidate.contact.firstname}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    contact: { ...newCandidate.contact, firstname: e.target.value }
                                                })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="lastname">Nom</Label>
                                            <Input
                                                id="lastname"
                                                value={newCandidate.contact.lastname}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    contact: { ...newCandidate.contact, lastname: e.target.value }
                                                })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="email">Email</Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={newCandidate.contact.email}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    contact: { ...newCandidate.contact, email: e.target.value }
                                                })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Téléphone</Label>
                                            <Input
                                                id="phone"
                                                value={newCandidate.contact.phone}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    contact: { ...newCandidate.contact, phone: e.target.value }
                                                })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="linkedin">LinkedIn</Label>
                                            <Input
                                                id="linkedin"
                                                value={newCandidate.contact.linkedin}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    contact: { ...newCandidate.contact, linkedin: e.target.value }
                                                })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="city">Ville</Label>
                                            <Input
                                                id="city"
                                                value={newCandidate.contact.city}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    contact: { ...newCandidate.contact, city: e.target.value }
                                                })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="experienceLevel">Niveau d'expérience</Label>
                                            <Select
                                                value={newCandidate.experienceLevel}
                                                onValueChange={(value) => setNewCandidate({
                                                    ...newCandidate,
                                                    experienceLevel: value as "JUNIOR" | "CONFIRMED" | "SENIOR"
                                                })}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sélectionner un niveau d'expérience" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="JUNIOR">Junior</SelectItem>
                                                    <SelectItem value="CONFIRMED">Confirmé</SelectItem>
                                                    <SelectItem value="SENIOR">Senior</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="yearsOfExperience">Années d'expérience</Label>
                                            <Input
                                                id="yearsOfExperience"
                                                type="number"
                                                value={newCandidate.yearsOfExperience}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    yearsOfExperience: parseInt(e.target.value)
                                                })}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="skills">Compétences</Label>
                                            <Textarea
                                                id="skills"
                                                value={newCandidate.skills.join('\n')}
                                                onChange={(e) => setNewCandidate({
                                                    ...newCandidate,
                                                    skills: e.target.value.split('\n').filter(skill => skill.trim())
                                                })}
                                                placeholder="Une compétence par ligne"
                                                required
                                            />
                                        </div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="w-full"
                                            onClick={() => setIsAddingNew(false)}
                                        >
                                            Retour à la recherche
                                        </Button>
                                    </>
                                )}
                                <DialogFooter>
                                    <Button type="submit" disabled={!isAddingNew && !selectedCandidate}>
                                        Inviter
                                    </Button>
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline">Annuler</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>

                    {/* Popin de confirmation de réinvitation */}
                    <Dialog open={openReinviteDialog} onOpenChange={setOpenReinviteDialog}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Confirmer la réinvitation</DialogTitle>
                            </DialogHeader>
                            <div className="py-4">
                                <p>Voulez-vous renvoyer un lien d'invitation au candidat ?</p>
                            </div>
                            <DialogFooter>
                                <Button onClick={handleReinvite}>
                                    Renvoyer l'invitation
                                </Button>
                                <DialogClose asChild>
                                    <Button variant="outline">Annuler</Button>
                                </DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    {/* Popin de visualisation du détail du test */}
                    <Dialog open={openViewDialog} onOpenChange={setOpenViewDialog}>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Détail du test</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 max-h-[70vh] overflow-y-auto">
                                {/* Résumé des sous-scores */}
                                {selectedResult?.responses && selectedResult.responses.length > 0 && (
                                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                                        <h3 className="font-semibold mb-2">Résumé des scores</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            {(() => {
                                                const subScores = calculateSubScores(selectedResult.responses, questions, test);
                                                return (
                                                    <>
                                                        <div>
                                                            <div className="text-sm text-gray-600">Front-end</div>
                                                            <div className="text-lg font-semibold">
                                                                {formatSubScore(subScores.frontend, subScores.frontendMax)}
                                                                <span className="text-sm text-gray-500 ml-1">
                                                                    ({subScores.frontend}/{subScores.frontendMax})
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <div className="text-sm text-gray-600">Back-end</div>
                                                            <div className="text-lg font-semibold">
                                                                {formatSubScore(subScores.backend, subScores.backendMax)}
                                                                <span className="text-sm text-gray-500 ml-1">
                                                                    ({subScores.backend}/{subScores.backendMax})
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    </div>
                                )}
                                
                                {selectedResult?.responses && selectedResult.responses.length > 0 ? (
                                    selectedResult.responses.map((resp, idx) => {
                                        const question = questions.find(q => q._id === resp.questionId);
                                        let correctionColor = "text-gray-700";
                                        if (typeof resp.score === "number" && question?.maxScore !== undefined) {
                                            if (resp.score === 0) correctionColor = "text-red-600";
                                            else if (resp.score === question.maxScore) correctionColor = "text-green-600";
                                            else correctionColor = "text-orange-500";
                                        }
                                        return (
                                            <div key={resp.questionId} className="border-b pb-4 mb-4">
                                                <div className="font-semibold mb-1">Question {idx + 1}</div>
                                                <div className="mb-1"><span className="font-medium">Énoncé :</span> <span className="text-gray-700">{question?.instruction || <span className="italic text-gray-400">Non disponible</span>}</span></div>
                                                <div className="mb-1"><span className="font-medium">Réponse du candidat :</span> <span className="text-gray-700">{resp.response || <span className="italic text-gray-400">Aucune réponse</span>}</span></div>
                                                <div className="mb-1"><span className="font-medium">Score obtenu :</span> <span className="text-gray-700">{typeof resp.score === "number" && question?.maxScore !== undefined ? `${resp.score} / ${question.maxScore}` : "-"}</span></div>
                                                <div className="mb-2"><span className="font-medium">Correction :</span> <span className={correctionColor}>{resp.comment || <span className="italic text-gray-400">Aucune correction</span>}</span></div>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleOpenManualCorrection(resp, question)}
                                                >
                                                    <Pencil className="w-4 h-4 mr-2" />
                                                    Corriger manuellement
                                                </Button>
                                            </div>
                                        );
                                    })
                                ) : (
                                    <div className="text-gray-500">Aucune réponse enregistrée pour ce test.</div>
                                )}
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button variant="outline">Fermer</Button>
                                </DialogClose>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>

                    {/* Popin de correction manuelle */}
                    <Dialog open={openManualCorrectionDialog} onOpenChange={setOpenManualCorrectionDialog}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Correction manuelle</DialogTitle>
                            </DialogHeader>
                            <form onSubmit={handleManualCorrection} className="space-y-4">
                                <div>
                                    <label className="block mb-1 font-medium">Score</label>
                                    <input
                                        type="number"
                                        className="w-full border rounded px-3 py-2"
                                        min={0}
                                        max={selectedResponse && questions.find(q => q._id === selectedResponse.questionId)?.maxScore}
                                        value={correctionForm.score}
                                        onChange={e => setCorrectionForm(f => ({ ...f, score: Number(e.target.value) }))}
                                        required
                                    />
                                    <p className="text-sm text-gray-500 mt-1">
                                        Score maximum : {selectedResponse && questions.find(q => q._id === selectedResponse.questionId)?.maxScore}
                                    </p>
                                </div>
                                <div>
                                    <label className="block mb-1 font-medium">Commentaire</label>
                                    <textarea
                                        className="w-full border rounded px-3 py-2"
                                        rows={4}
                                        value={correctionForm.comment}
                                        onChange={e => setCorrectionForm(f => ({ ...f, comment: e.target.value }))}
                                    />
                                </div>
                                <DialogFooter>
                                    <Button type="submit">Enregistrer la correction</Button>
                                    <DialogClose asChild>
                                        <Button type="button" variant="outline">Annuler</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </SidebarProvider>
            </AuthGuard>
        </div >
    );
} 