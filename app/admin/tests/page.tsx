"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchAPI } from "@/lib/api-request-utils";
import {
    Table,
    TableHeader,
    TableRow,
    TableHead,
    TableBody,
    TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Pencil, Trash2, Check, ChevronDown, Filter, SortAsc, Eye } from "lucide-react";
import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose,
} from "@/components/ui/dialog";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminHeader } from "@/components/admin-header";
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination, PaginationData } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { PERMISSIONS } from "@/lib/roles-utils";

interface Test {
    _id: string;
    title: string;
    description: string;
    targetJob: string;
    targetJobName: string;
    seniorityLevel: string;
    questions: any[];
    createdAt?: { $date: { $numberLong: string } } | string;
    state: string;
    categories?: { name: string; expertiseLevel: string }[];
}

interface Pagination {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

const STATUS_LABELS: Record<string, string> = {
    draft: "Brouillon",
    published: "Publié",
    archived: "Archivé",
};
const STATUS_COLORS: Record<string, string> = {
    draft: "bg-orange-100 text-orange-700",
    published: "bg-green-100 text-green-700",
    archived: "bg-muted text-muted-foreground",
};

const SORT_OPTIONS = [
    { label: "Modifié le (récent)", value: "updatedAt_desc" },
    { label: "Titre A-Z", value: "title_asc" },
    { label: "Titre Z-A", value: "title_desc" },
];

const STATUS_OPTIONS = [
    { label: "Tous les états", value: "all" },
    { label: "Brouillon", value: "draft" },
    { label: "Publié", value: "published" },
    { label: "Archivé", value: "archived" },
];

// Les jobs seront maintenant chargés dynamiquement depuis l'API
const SENIORITY_OPTIONS = [
    { label: "Étudiant", value: "student" },
    { label: "Junior", value: "junior" },
    { label: "Intermédiaire", value: "intermediate" },
    { label: "Senior", value: "senior" },
];

const EXPERTISE_LEVELS = [
    { label: "Débutant", value: "beginner" },
    { label: "Intermédiaire", value: "intermediate" },
    { label: "Avancé", value: "advanced" },
];

export default function TestsPage() {
    const router = useRouter();
    const [tests, setTests] = useState<Test[]>([]);
    const [pagination, setPagination] = useState<PaginationData | null>({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 50,
        hasNextPage: false,
        hasPreviousPage: false,
    });
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("all");
    const [sort, setSort] = useState(SORT_OPTIONS[0].value);
    const [openDialog, setOpenDialog] = useState(false);
    const [openArchiveDialog, setOpenArchiveDialog] = useState(false);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
    const [testToArchive, setTestToArchive] = useState<Test | null>(null);
    const [testToDelete, setTestToDelete] = useState<Test | null>(null);
    const [editTest, setEditTest] = useState<Test | null>(null);
    const [form, setForm] = useState({
        title: "",
        description: "",
        targetJob: "",
        seniorityLevel: SENIORITY_OPTIONS[0].value,
        state: "draft",
    });
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState("");
    const [categoriesList, setCategoriesList] = useState<{ _id: string; name: string }[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<{ name: string; expertiseLevel: string }[]>([]);
    const [newCategoryName, setNewCategoryName] = useState("");
    const [newCategoryLevel, setNewCategoryLevel] = useState(EXPERTISE_LEVELS[0].value);
    const [jobsList, setJobsList] = useState<{ _id: string; name: string }[]>([]);
    const [newJobName, setNewJobName] = useState("");

    const fetchTests = async (params: { page?: number; search?: string; status?: string; sort?: string } = {}) => {
        setLoading(true);
        try {
            const query = new URLSearchParams({
                page: String(params.page || page),
                search: params.search ?? search,
                sortBy: (params.sort ?? sort).split("_")[0],
                sortOrder: (params.sort ?? sort).split("_")[1],
                ...(params.status && params.status !== "all" ? { state: params.status } : {}),
                limit: String(pagination?.itemsPerPage || 50),
            });
            const res = await fetchAPI(`/exams?${query.toString()}`);
            const data = await res.json();
            setTests(data.data);
            setPagination({
                ...data.pagination,
                totalPages: Math.max(1, data.pagination?.totalPages || 1),
                itemsPerPage: data.pagination?.itemsPerPage || 50,
            });
        } catch (e) {
            setTests([]);
            setPagination({
                currentPage: 1,
                totalPages: 1,
                totalItems: 0,
                itemsPerPage: 50,
                hasNextPage: false,
                hasPreviousPage: false,
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTests({ page: 1, search, status, sort });
    }, [search, status, sort]);

    useEffect(() => {
        fetchTests({ page, search, status, sort });
    }, [page]);

    useEffect(() => {
        if (openDialog) {
            // Charger les catégories
            fetchAPI("/exams/categories")
                .then(res => res.json())
                .then(data => setCategoriesList(data.array || []));

            // Charger les jobs
            fetchAPI("/exams/jobs")
                .then(res => res.json())
                .then(data => setJobsList(data.array || []));

            if (editTest && editTest.categories) {
                setSelectedCategories(
                    editTest.categories.map((cat: any) => ({
                        name: cat.name || cat.categoryName || "",
                        expertiseLevel: cat.expertiseLevel || EXPERTISE_LEVELS[0].value,
                    }))
                );
            } else {
                setSelectedCategories([]);
            }
        }
    }, [openDialog, editTest]);

    const handleOpenAdd = () => {
        setEditTest(null);
        setForm({
            title: "",
            description: "",
            targetJob: "",
            seniorityLevel: SENIORITY_OPTIONS[0].value,
            state: "draft",
        });
        setFormError("");
        setOpenDialog(true);
    };

    const handleOpenEdit = (test: Test) => {
        setForm({
            title: test.title || "",
            description: test.description || "",
            targetJob: test.targetJob || "",
            seniorityLevel: test.seniorityLevel || SENIORITY_OPTIONS[0].value,
            state: test.state || "draft",
        });
        setEditTest(test);
        setFormError("");
        setOpenDialog(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError("");
        try {
            if (!form.title.trim() || !form.targetJob.trim() || !form.seniorityLevel.trim() || !form.description.trim()) {
                setFormError("Tous les champs sont obligatoires.");
                setFormLoading(false);
                return;
            }
            const payload = {
                ...form,
                categories: selectedCategories,
            };
            if (editTest) {
                await fetchAPI(`/exams/test/${editTest._id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
            } else {
                await fetchAPI("/exams/test", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(payload),
                });
            }
            setOpenDialog(false);
            setForm({ title: "", description: "", targetJob: "", seniorityLevel: SENIORITY_OPTIONS[0].value, state: "draft" });
            setEditTest(null);
            fetchTests();
        } catch (err) {
            setFormError("Erreur lors de l'enregistrement.");
        } finally {
            setFormLoading(false);
        }
    };

    const handleViewDetails = (testId: string) => {
        router.push(`/admin/tests/${testId}`);
    };

    const handleArchiveTest = async () => {
        if (!testToArchive) return;
        try {
            const payload = {
                ...testToArchive,
                state: "archived",
                categories: testToArchive.categories?.map(cat => ({
                    name: cat.name,
                    expertiseLevel: cat.expertiseLevel
                }))
            };
            await fetchAPI(`/exams/test/${testToArchive._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            setOpenArchiveDialog(false);
            setTestToArchive(null);
            fetchTests();
        } catch (err) {
            console.error("Erreur lors de l'archivage du test:", err);
        }
    };

    const handleDeleteTest = async () => {
        if (!testToDelete) return;
        try {
            await fetchAPI(`/exams/test/${testToDelete._id}`, {
                method: "DELETE",
            });
            setOpenDeleteDialog(false);
            setTestToDelete(null);
            fetchTests();
        } catch (err) {
            console.error("Erreur lors de la suppression du test:", err);
        }
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleItemsPerPageChange = (value: string) => {
        if (!pagination) return;
        setPagination({ ...pagination, itemsPerPage: Number(value), currentPage: 1 });
        setPage(1);
        // Il faudrait aussi relancer fetchTests avec le nouveau paramètre si l'API le supporte
    };

    return (
        <div className="h-screen flex overflow-hidden">
            <SidebarProvider defaultOpen={true}>
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_TESTS_ACCESS]}>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Tests techniques", href: "/admin/tests" }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <CardTitle>Tests techniques</CardTitle>
                                    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
                                        <DialogTrigger asChild>
                                            <Button className="ml-auto" variant="default" onClick={handleOpenAdd}>
                                                + Ajouter un test
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>{editTest ? "Modifier un test" : "Ajouter un test"}</DialogTitle>
                                            </DialogHeader>
                                            <form onSubmit={handleSubmit} className="space-y-4">
                                                <div>
                                                    <label className="block mb-1 font-medium">Titre</label>
                                                    <Input
                                                        value={form.title}
                                                        onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                                        placeholder="Titre du test"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block mb-1 font-medium">Description</label>
                                                    <Input
                                                        value={form.description}
                                                        onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                                        placeholder="Description du test"
                                                        required
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block mb-1 font-medium">Métier ciblé</label>
                                                    <div className="flex flex-wrap gap-2 mb-2 items-center">
                                                        <select
                                                            className="flex h-9 w-40 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                            value={form.targetJob}
                                                            onChange={e => setForm(f => ({ ...f, targetJob: e.target.value }))}
                                                            required
                                                        >
                                                            <option value="">-- Sélectionner --</option>
                                                            {jobsList.map(job => (
                                                                <option key={job._id} value={job.name}>{job.name}</option>
                                                            ))}
                                                        </select>
                                                        <span className="text-muted-foreground">ou</span>
                                                        <input
                                                            className="flex h-9 w-40 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                            placeholder="Nouveau métier"
                                                            value={newJobName}
                                                            onChange={e => setNewJobName(e.target.value)}
                                                        />
                                                        <Button type="button" onClick={async () => {
                                                            if (!newJobName) return;
                                                            if (jobsList.some(job => job.name === newJobName)) return;
                                                            // Création côté API
                                                            try {
                                                                const res = await fetchAPI("/exams/jobs", {
                                                                    method: "POST",
                                                                    headers: { "Content-Type": "application/json" },
                                                                    body: JSON.stringify({ name: newJobName }),
                                                                });
                                                                const data = await res.json();
                                                                if (data.job) {
                                                                    setJobsList(prev => [...prev, data.job]);
                                                                    setForm(f => ({ ...f, targetJob: newJobName }));
                                                                }
                                                            } catch (e) {
                                                                // Optionnel : afficher une erreur
                                                            }
                                                            setNewJobName("");
                                                        }}>Ajouter</Button>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block mb-1 font-medium">Niveau</label>
                                                    <select
                                                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                        value={form.seniorityLevel}
                                                        onChange={e => setForm(f => ({ ...f, seniorityLevel: e.target.value }))}
                                                        required
                                                    >
                                                        {SENIORITY_OPTIONS.map(opt => (
                                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block mb-1 font-medium">État</label>
                                                    <select
                                                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                        value={form.state || 'draft'}
                                                        onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                                                        required
                                                    >
                                                        <option value="draft">Brouillon</option>
                                                        <option value="published">Publié</option>
                                                        <option value="archived">Archivé</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="block mb-1 font-medium">Catégories</label>
                                                    <div className="flex flex-wrap gap-2 mb-2 items-center">
                                                        <select
                                                            className="flex h-9 w-40 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                            value={newCategoryName}
                                                            onChange={e => setNewCategoryName(e.target.value)}
                                                        >
                                                            <option value="">-- Sélectionner --</option>
                                                            {categoriesList.map(cat => (
                                                                <option key={cat._id} value={cat.name}>{cat.name}</option>
                                                            ))}
                                                        </select>
                                                        <span className="text-muted-foreground">ou</span>
                                                        <input
                                                            className="flex h-9 w-40 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                            placeholder="Nouvelle catégorie"
                                                            value={newCategoryName}
                                                            onChange={e => setNewCategoryName(e.target.value)}
                                                        />
                                                        <select
                                                            className="flex h-9 w-32 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                                            value={newCategoryLevel}
                                                            onChange={e => setNewCategoryLevel(e.target.value)}
                                                        >
                                                            {EXPERTISE_LEVELS.map(lvl => (
                                                                <option key={lvl.value} value={lvl.value}>{lvl.label}</option>
                                                            ))}
                                                        </select>
                                                        <Button type="button" onClick={async () => {
                                                            if (!newCategoryName) return;
                                                            if (selectedCategories.some(cat => cat.name === newCategoryName)) return;
                                                            let categoryExists = categoriesList.some(cat => cat.name === newCategoryName);
                                                            if (!categoryExists) {
                                                                // Création côté API
                                                                try {
                                                                    const res = await fetchAPI("/exams/categories", {
                                                                        method: "POST",
                                                                        headers: { "Content-Type": "application/json" },
                                                                        body: JSON.stringify({ name: newCategoryName }),
                                                                    });
                                                                    const data = await res.json();
                                                                    if (data.category) {
                                                                        setCategoriesList(prev => [...prev, data.category]);
                                                                    }
                                                                } catch (e) {
                                                                    // Optionnel : afficher une erreur
                                                                }
                                                            }
                                                            setSelectedCategories([...selectedCategories, { name: newCategoryName, expertiseLevel: newCategoryLevel }]);
                                                            setNewCategoryName("");
                                                            setNewCategoryLevel(EXPERTISE_LEVELS[0].value);
                                                        }}>Ajouter</Button>
                                                    </div>
                                                    <ul className="mb-2">
                                                        {selectedCategories.map((cat, idx) => (
                                                            <li key={`${cat.name}-${cat.expertiseLevel}-${idx}`} className="flex items-center gap-2">
                                                                <span className="font-medium">{cat.name}</span>
                                                                <span className="text-xs text-muted-foreground">({EXPERTISE_LEVELS.find(lvl => lvl.value === cat.expertiseLevel)?.label})</span>
                                                                <Button type="button" size="sm" variant="outline" onClick={() => setSelectedCategories(selectedCategories.filter((_, i) => i !== idx))}>Supprimer</Button>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                {formError && <div className="text-red-600 text-sm">{formError}</div>}
                                                <DialogFooter>
                                                    <Button type="submit" disabled={formLoading}>
                                                        {formLoading ? "Enregistrement..." : editTest ? "Enregistrer" : "Ajouter"}
                                                    </Button>
                                                    <DialogClose asChild>
                                                        <Button type="button" variant="outline">Annuler</Button>
                                                    </DialogClose>
                                                </DialogFooter>
                                            </form>
                                        </DialogContent>
                                    </Dialog>
                                </CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="relative flex-1">
                                            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                                            <Input
                                                placeholder="Rechercher un test..."
                                                value={search}
                                                onChange={e => { setSearch(e.target.value); setPage(1); }}
                                                className="pl-8"
                                            />
                                        </div>
                                        <Select value={status} onValueChange={value => { setStatus(value); setPage(1); }}>
                                            <SelectTrigger className="w-[180px]">
                                                <SelectValue placeholder="Filtrer par état" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {STATUS_OPTIONS.map(opt => (
                                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Select value={sort} onValueChange={value => { setSort(value); setPage(1); }}>
                                            <SelectTrigger className="w-[180px]">
                                                <SortAsc className="mr-2 h-4 w-4" />
                                                <SelectValue placeholder="Trier par" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SORT_OPTIONS.map(opt => (
                                                    <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="min-w-[180px] font-bold px-4 py-3">Titre</TableHead>
                                                <TableHead className="font-bold px-4 py-3">Description</TableHead>
                                                <TableHead className="font-bold px-4 py-3">Métier ciblé</TableHead>
                                                <TableHead className="font-bold px-4 py-3">Niveau</TableHead>
                                                <TableHead className="font-bold px-4 py-3">Nombre de questions</TableHead>
                                                <TableHead className="font-bold px-4 py-3">Date de création</TableHead>
                                                <TableHead className="font-bold px-4 py-3">État</TableHead>
                                                <TableHead className="font-bold text-right px-4 py-3">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {loading ? (
                                                <TableRow>
                                                    <TableCell colSpan={8} className="text-center py-8">Chargement...</TableCell>
                                                </TableRow>
                                            ) : tests.length === 0 ? (
                                                <TableRow>
                                                    <TableCell colSpan={8} className="text-center py-8">Aucun test trouvé</TableCell>
                                                </TableRow>
                                            ) : (
                                                tests.map(test => {
                                                    let date = "-";
                                                    if (test.createdAt) {
                                                        if (typeof test.createdAt === "string") {
                                                            date = new Date(test.createdAt).toLocaleDateString();
                                                        } else if (typeof test.createdAt === "object" && test.createdAt.$date) {
                                                            date = new Date(Number(test.createdAt.$date.$numberLong)).toLocaleDateString();
                                                        }
                                                    }
                                                    return (
                                                        <TableRow key={test._id}>
                                                            <TableCell className="font-medium px-4 py-3">{test.title}</TableCell>
                                                            <TableCell className="px-4 py-3">{test.description}</TableCell>
                                                            <TableCell className="px-4 py-3">{test.targetJobName}</TableCell>
                                                            <TableCell className="px-4 py-3">{test.seniorityLevel}</TableCell>
                                                            <TableCell className="px-4 py-3">{test.questions?.length ?? 0}</TableCell>
                                                            <TableCell className="px-4 py-3">{date}</TableCell>
                                                            <TableCell className="px-4 py-3">
                                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${STATUS_COLORS[test.state] || "bg-muted text-muted-foreground"}`}>
                                                                    {STATUS_LABELS[test.state] || test.state}
                                                                </span>
                                                            </TableCell>
                                                            <TableCell className="text-right px-4 py-3">
                                                                <div className="flex justify-end gap-2">
                                                                    <Button variant="ghost" size="icon" aria-label="Voir les détails" onClick={() => handleViewDetails(test._id)}>
                                                                        <Eye className="w-4 h-4" />
                                                                    </Button>
                                                                    <Button variant="ghost" size="icon" aria-label="Éditer" onClick={() => handleOpenEdit(test)}>
                                                                        <Pencil className="w-4 h-4" />
                                                                    </Button>
                                                                    <Button
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        aria-label="Supprimer"
                                                                        onClick={() => {
                                                                            if (test.state === "archived") {
                                                                                setTestToDelete(test);
                                                                                setOpenDeleteDialog(true);
                                                                            } else {
                                                                                setTestToArchive(test);
                                                                                setOpenArchiveDialog(true);
                                                                            }
                                                                        }}
                                                                    >
                                                                        <Trash2 className="w-4 h-4" />
                                                                    </Button>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    );
                                                })
                                            )}
                                        </TableBody>
                                    </Table>
                                    {pagination && (
                                        <Pagination
                                            pagination={pagination}
                                            onPageChange={handlePageChange}
                                            onItemsPerPageChange={handleItemsPerPageChange}
                                        />
                                    )}
                                    <Dialog open={openArchiveDialog} onOpenChange={setOpenArchiveDialog}>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Archiver le test</DialogTitle>
                                            </DialogHeader>
                                            <p>Êtes-vous sûr de vouloir archiver ce test ?</p>
                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setOpenArchiveDialog(false)}>
                                                    Annuler
                                                </Button>
                                                <Button variant="destructive" onClick={handleArchiveTest}>
                                                    Archiver
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                    <Dialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Supprimer définitivement le test</DialogTitle>
                                            </DialogHeader>
                                            <p>Êtes-vous sûr de vouloir supprimer définitivement ce test ? Cette action est irréversible.</p>
                                            <DialogFooter>
                                                <Button variant="outline" onClick={() => setOpenDeleteDialog(false)}>
                                                    Annuler
                                                </Button>
                                                <Button variant="destructive" onClick={handleDeleteTest}>
                                                    Supprimer définitivement
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                </CardContent>
                            </Card>
                        </div>
                    </SidebarInset>
                </AuthGuard>
            </SidebarProvider>
        </div>
    );
} 