'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Save, Send } from "lucide-react"
import { AdminSidebar } from "@/components/admin-sidebar"
import { AdminHeader } from "@/components/admin-header"
import { AuthGuard } from "@/components/auth-guard"
import { PERMISSIONS } from "@/lib/roles-utils"
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog"
import { fetchAPI } from "@/lib/api-request-utils"
import { useRouter } from "next/navigation"
import { useParams } from "next/navigation"
import Editor from "@monaco-editor/react"

interface EmailTemplate {
    _id: string
    name: string
    subject: string
    body: string
    category: string
    createdAt: string
    updatedAt: string
}

export default function AdminEmailTemplateEditPage() {
    const router = useRouter()
    const params = useParams()
    const templateId = params.id as string

    const [template, setTemplate] = React.useState<EmailTemplate | null>(null)
    const [isLoading, setIsLoading] = React.useState(true)
    const [isSaving, setIsSaving] = React.useState(false)
    const [isTestModalOpen, setIsTestModalOpen] = React.useState(false)
    const [testEmail, setTestEmail] = React.useState('')
    const [isSendingTest, setIsSendingTest] = React.useState(false)
    const [variables, setVariables] = React.useState<Record<string, string>>({})
    const [formData, setFormData] = React.useState({
        name: '',
        subject: '',
        body: '',
        category: 'global'
    })

    React.useEffect(() => {
        const fetchTemplate = async () => {
            try {
                const response = await fetchAPI(`/mailTemplate/${templateId}`)
                if (response.ok) {
                    const data: EmailTemplate = await response.json()
                    setTemplate(data)
                    setFormData({
                        name: data.name,
                        subject: data.subject,
                        body: data.body,
                        category: data.category
                    })
                } else {
                    console.error('Erreur lors de la récupération du template')
                    router.push('/admin/email-templates')
                }
            } catch (error) {
                console.error('Erreur lors de la récupération du template:', error)
                router.push('/admin/email-templates')
            } finally {
                setIsLoading(false)
            }
        }

        if (templateId) {
            fetchTemplate()
        }
    }, [templateId, router])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSaving(true)

        try {
            const response = await fetchAPI(`/mailTemplate/${templateId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            })

            if (response.ok) {
                const updatedTemplate: EmailTemplate = await response.json()
                setTemplate(updatedTemplate)
                setFormData({
                    name: updatedTemplate.name,
                    subject: updatedTemplate.subject,
                    body: updatedTemplate.body,
                    category: updatedTemplate.category
                })
                // Optionnel : afficher un message de succès
            } else {
                const errorData = await response.json()
                console.error('Erreur lors de la mise à jour:', errorData.message)
                // Optionnel : afficher un message d'erreur
            }
        } catch (error) {
            console.error('Erreur lors de la mise à jour du template:', error)
        } finally {
            setIsSaving(false)
        }
    }

    const getCategoryLabel = (category: string) => {
        switch (category) {
            case 'welcome': return 'Bienvenue'
            case 'notification': return 'Notification'
            case 'reminder': return 'Rappel'
            case 'custom': return 'Personnalisé'
            case 'global': return 'Global'
            default: return category
        }
    }

    // Détecter les variables dans le contenu HTML
    const detectVariables = (content: string): string[] => {
        const variableRegex = /\{([^}]+)\}/g
        const matches = content.match(variableRegex)
        if (!matches) return []

        // Extraire les noms des variables (sans les accolades)
        return [...new Set(matches.map(match => match.slice(1, -1)))]
    }

    // Remplacer les variables dans le contenu
    const replaceVariables = (content: string, vars: Record<string, string>): string => {
        let result = content
        Object.entries(vars).forEach(([key, value]) => {
            const regex = new RegExp(`\\{${key}\\}`, 'g')
            result = result.replace(regex, value)
        })
        return result
    }

    // Mettre à jour les variables détectées quand le contenu change
    React.useEffect(() => {
        const detectedVars = detectVariables(formData.body)
        const currentVars = Object.keys(variables)

        // Ajouter les nouvelles variables avec des valeurs par défaut
        const newVars: Record<string, string> = { ...variables }
        detectedVars.forEach(varName => {
            if (!currentVars.includes(varName)) {
                newVars[varName] = `[${varName}]`
            }
        })

        // Supprimer les variables qui ne sont plus utilisées
        Object.keys(newVars).forEach(varName => {
            if (!detectedVars.includes(varName)) {
                delete newVars[varName]
            }
        })

        setVariables(newVars)
    }, [formData.body])

    const handleSendTest = async () => {
        if (!testEmail || !template) return

        setIsSendingTest(true)
        try {
            const response = await fetchAPI('/mailTemplate/send-test', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    templateId: template._id,
                    email: testEmail,
                    variables: variables
                }),
            })

            if (response.ok) {
                setIsTestModalOpen(false)
                setTestEmail('')
                // Optionnel : afficher un message de succès
            } else {
                const errorData = await response.json()
                console.error('Erreur lors de l\'envoi du test:', errorData.message)
                // Optionnel : afficher un message d'erreur
            }
        } catch (error) {
            console.error('Erreur lors de l\'envoi du test:', error)
        } finally {
            setIsSendingTest(false)
        }
    }

    // Mémoriser le contenu HTML de l'aperçu
    const previewContent = React.useMemo(() => {
        if (!formData.body) return '<p>Aucun contenu</p>'
        return replaceVariables(
            formData.body.replace(/<img([^>]*)>/gi, '<img$1 style="max-width: 100%; height: auto;" />'),
            variables
        )
    }, [formData.body, variables])

    if (isLoading) {
        return (
            <div className="h-screen flex overflow-hidden">
                <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_MAIL_TEMPLATES_ACCESS]}>
                    <SidebarProvider>
                        <AdminSidebar />
                        <SidebarInset className="flex flex-col h-screen">
                            <div className="flex items-center justify-center h-full">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                            </div>
                        </SidebarInset>
                    </SidebarProvider>
                </AuthGuard>
            </div>
        )
    }

    if (!template) {
        return null
    }

    return (
        <div className="h-screen flex overflow-hidden">
            <AuthGuard requiredPermissions={[PERMISSIONS.ADMIN_MAIL_TEMPLATES_ACCESS]}>
                <SidebarProvider>
                    <AdminSidebar />
                    <SidebarInset className="flex flex-col h-screen">
                        <AdminHeader
                            breadcrumbItems={[
                                { label: "Admin", href: "/admin" },
                                { label: "Templates de mail", href: "/admin/email-templates" },
                                { label: template.name, href: `/admin/email-templates/${templateId}/edit` }
                            ]}
                        />
                        <div className="flex-1 overflow-auto p-4 bg-background admin-sidebar-scrollbar">
                            <div className="flex items-center justify-between">
                                <Button variant="outline" onClick={() => router.push('/admin/email-templates')}>
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Retour
                                </Button>
                                <div className="flex gap-2">
                                    <Dialog open={isTestModalOpen} onOpenChange={setIsTestModalOpen}>
                                        <DialogTrigger asChild>
                                            <Button variant="outline">
                                                <Send className="mr-2 h-4 w-4" />
                                                Envoyer un test
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Envoyer un email de test</DialogTitle>
                                                <DialogDescription>
                                                    Entrez l'adresse email du destinataire pour envoyer un test de ce template.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-4">
                                                <div className="space-y-2">
                                                    <Label htmlFor="test-email">Adresse email</Label>
                                                    <Input
                                                        id="test-email"
                                                        type="email"
                                                        value={testEmail}
                                                        onChange={(e) => setTestEmail(e.target.value)}
                                                        placeholder="destinataire@example.com"
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={() => setIsTestModalOpen(false)}
                                                >
                                                    Annuler
                                                </Button>
                                                <Button
                                                    type="button"
                                                    onClick={handleSendTest}
                                                    disabled={!testEmail || isSendingTest}
                                                >
                                                    {isSendingTest ? 'Envoi...' : 'Envoyer le test'}
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    </Dialog>
                                    <Button onClick={handleSubmit} disabled={isSaving}>
                                        <Save className="mr-2 h-4 w-4" />
                                        {isSaving ? 'Enregistrement...' : 'Enregistrer'}
                                    </Button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                                {/* Formulaire d'édition */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Édition du template</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Nom du template</Label>
                                            <Input
                                                id="name"
                                                value={formData.name}
                                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                placeholder="Nom du template"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="category">Catégorie</Label>
                                            <Select
                                                value={formData.category}
                                                onValueChange={(value) => setFormData({ ...formData, category: value })}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Sélectionner une catégorie" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="welcome">Bienvenue</SelectItem>
                                                    <SelectItem value="notification">Notification</SelectItem>
                                                    <SelectItem value="reminder">Rappel</SelectItem>
                                                    <SelectItem value="custom">Personnalisé</SelectItem>
                                                    <SelectItem value="global">Global</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="subject">Sujet de l'email</Label>
                                            <Input
                                                id="subject"
                                                value={formData.subject}
                                                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                                placeholder="Sujet de l'email"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="body">Contenu de l'email</Label>
                                            <div className="border border-border rounded-md overflow-hidden">
                                                <Editor
                                                    height="800px"
                                                    language="html"
                                                    value={formData.body}
                                                    onChange={(value) => setFormData({ ...formData, body: value || '' })}
                                                    options={{
                                                        minimap: { enabled: false },
                                                        fontSize: 14,
                                                        lineNumbers: 'on',
                                                        roundedSelection: false,
                                                        scrollBeyondLastLine: false,
                                                        automaticLayout: true,
                                                        wordWrap: 'on',
                                                        theme: 'vs-light',
                                                        suggestOnTriggerCharacters: true,
                                                        quickSuggestions: true,
                                                        acceptSuggestionOnEnter: 'on',
                                                        tabCompletion: 'on',
                                                        wordBasedSuggestions: 'currentDocument',
                                                        parameterHints: {
                                                            enabled: true
                                                        },
                                                        suggest: {
                                                            showKeywords: true,
                                                            showSnippets: true,
                                                            showClasses: true,
                                                            showFunctions: true,
                                                            showVariables: true,
                                                            showConstants: true,
                                                            showEnums: true,
                                                            showEnumMembers: true,
                                                            showColors: true,
                                                            showFiles: true,
                                                            showReferences: true,
                                                            showFolders: true,
                                                            showTypeParameters: true,
                                                            showWords: true,
                                                            showUsers: true,
                                                            showIssues: true
                                                        }
                                                    }}
                                                />
                                            </div>
                                            <p className="text-sm text-gray-500">
                                                Éditeur HTML avec autocomplétion et coloration syntaxique. Utilisez Ctrl+Space pour l'autocomplétion.
                                            </p>
                                        </div>

                                        {/* Variables détectées */}
                                        <div className="space-y-2">
                                            <Label className="text-sm font-medium">Variables détectées (test pour visualiser les variables)</Label>
                                            {Object.keys(variables).length === 0 ? (
                                                <p className="text-sm text-gray-500">
                                                    Aucune variable détectée. Utilisez {`{nomVariable}`} dans votre code.
                                                </p>
                                            ) : (
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    {Object.entries(variables).map(([varName, value]) => (
                                                        <div key={varName} className="space-y-1">
                                                            <Label className="text-xs font-medium text-gray-600">{`{${varName}}`}</Label>
                                                            <Input
                                                                value={value}
                                                                onChange={(e) => setVariables({
                                                                    ...variables,
                                                                    [varName]: e.target.value
                                                                })}
                                                                placeholder={`Valeur pour ${varName}`}
                                                                className="text-sm h-8"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>

                                {/* Aperçu */}
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Aperçu de l'email</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            <div>
                                                <Label className="text-sm font-medium text-gray-700">De :</Label>
                                                <p className="text-sm text-gray-600">noreply@programisto.fr</p>
                                            </div>
                                            <div>
                                                <Label className="text-sm font-medium text-gray-700">À :</Label>
                                                <p className="text-sm text-gray-600">destinataire@example.com</p>
                                            </div>
                                            <div>
                                                <Label className="text-sm font-medium text-gray-700">Sujet :</Label>
                                                <p className="text-sm text-gray-600">{formData.subject || 'Aucun sujet'}</p>
                                            </div>
                                            <Separator />
                                            <div>
                                                <Label className="text-sm font-medium text-gray-700">Contenu :</Label>
                                                <div
                                                    className="mt-2 p-4 border border-border rounded-md bg-card text-base"
                                                    dangerouslySetInnerHTML={{
                                                        __html: previewContent
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </AuthGuard>
        </div>
    )
}
