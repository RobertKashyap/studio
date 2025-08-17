import { Header } from '@/components/layout/Header';
import { SmartMedicalId } from '@/components/features/SmartMedicalId';
import { MedicineReminder } from '@/components/features/MedicineReminder';
import { FirstAidChatbot } from '@/components/features/FirstAidChatbot';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Clipboard, Pill, Bot } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <Tabs defaultValue="medical-id" className="w-full">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 bg-primary/10 h-auto md:h-12 rounded-lg">
            <TabsTrigger value="medical-id" className="py-2.5 text-sm md:text-base"><Clipboard className="mr-2 h-5 w-5" /> Smart Medical ID</TabsTrigger>
            <TabsTrigger value="reminders" className="py-2.5 text-sm md:text-base"><Pill className="mr-2 h-5 w-5" /> Medicine Reminders</TabsTrigger>
            <TabsTrigger value="chatbot" className="py-2.5 text-sm md:text-base"><Bot className="mr-2 h-5 w-5" /> First-Aid Chatbot</TabsTrigger>
          </TabsList>
          <TabsContent value="medical-id" className="mt-6">
            <SmartMedicalId />
          </TabsContent>
          <TabsContent value="reminders" className="mt-6">
            <MedicineReminder />
          </TabsContent>
          <TabsContent value="chatbot" className="mt-6">
            <FirstAidChatbot />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
