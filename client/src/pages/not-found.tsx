import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { PageSeo } from "@/components/seo/page-seo";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50">
      <PageSeo
        title="Siden finnes ikke | FotoDS"
        description="Siden du leter etter finnes ikke. Gå til forsiden til FotoDS for å se portefølje, priser og kontaktinformasjon."
        noindex
      />
      <Card className="w-full max-w-md mx-4">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <h1 className="text-2xl font-bold text-gray-900">404 – siden finnes ikke</h1>
          </div>

          <p className="mt-4 text-sm text-gray-600">
            Siden du leter etter finnes ikke.{" "}
            <Link href="/" className="underline">
              Gå til forsiden
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
