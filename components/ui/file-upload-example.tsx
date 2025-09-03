'use client'

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FileUpload } from "@/components/ui/file-upload"

export function FileUploadExample() {
  const [eventImageId, setEventImageId] = React.useState<string | undefined>(undefined)
  const [documentId, setDocumentId] = React.useState<string | undefined>(undefined)
  const [avatarId, setAvatarId] = React.useState<string | undefined>(undefined)

  return (
    <div className="space-y-6 p-6">
      <h2 className="text-2xl font-bold">Exemples d'utilisation du composant FileUpload</h2>
      
      {/* Exemple 1: Upload d'image pour événement */}
      <Card>
        <CardHeader>
          <CardTitle>Upload d'image pour événement</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload
            value={eventImageId}
            onChange={(fileId) => setEventImageId(fileId || undefined)}
            accept="image/*"
            entityName="event"
            tenantId="default"
            placeholder="Glissez-déposez une image pour votre événement"
          />
          {eventImageId && (
            <p className="mt-2 text-sm text-muted-foreground">
              Image sélectionnée: {eventImageId}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Exemple 2: Upload de document avec validation stricte */}
      <Card>
        <CardHeader>
          <CardTitle>Upload de document</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload
            value={documentId}
            onChange={(fileId) => setDocumentId(fileId || undefined)}
            accept=".pdf,.doc,.docx,.txt"
            maxSize={5 * 1024 * 1024} // 5MB
            entityName="document"
            tenantId="default"
            placeholder="Sélectionnez un document (PDF, Word, TXT - max 5MB)"
          />
          {documentId && (
            <p className="mt-2 text-sm text-muted-foreground">
              Document sélectionné: {documentId}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Exemple 3: Upload d'avatar avec taille limitée */}
      <Card>
        <CardHeader>
          <CardTitle>Upload d'avatar</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload
            value={avatarId}
            onChange={(fileId) => setAvatarId(fileId || undefined)}
            accept="image/*"
            maxSize={2 * 1024 * 1024} // 2MB
            entityName="avatar"
            tenantId="default"
            placeholder="Ajoutez votre photo de profil (max 2MB)"
          />
          {avatarId && (
            <p className="mt-2 text-sm text-muted-foreground">
              Avatar sélectionné: {avatarId}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Exemple 4: Composant désactivé */}
      <Card>
        <CardHeader>
          <CardTitle>Upload désactivé</CardTitle>
        </CardHeader>
        <CardContent>
          <FileUpload
            value={undefined}
            onChange={() => {}}
            accept="image/*"
            disabled={true}
            placeholder="Upload temporairement désactivé"
          />
        </CardContent>
      </Card>

      {/* Résumé des fichiers sélectionnés */}
      <Card>
        <CardHeader>
          <CardTitle>Résumé des fichiers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p><strong>Image d'événement:</strong> {eventImageId || 'Aucune'}</p>
            <p><strong>Document:</strong> {documentId || 'Aucun'}</p>
            <p><strong>Avatar:</strong> {avatarId || 'Aucun'}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
