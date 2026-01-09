import { Sidebar } from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, RefreshCw } from "lucide-react";

export default function Settings() {
  return (
    <div className="flex min-h-screen bg-[#313338]">
      <Sidebar />
      <main className="flex-1 ml-64 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
             <div>
                <h1 className="text-3xl font-display font-bold text-white">Bot Settings</h1>
                <p className="text-gray-400">Configure global behaviors and command permissions.</p>
             </div>
             <Button className="discord-button gap-2">
                <Save className="w-4 h-4" />
                Save Changes
             </Button>
          </div>

          <Tabs defaultValue="general" className="w-full">
            <TabsList className="bg-[#2B2D31] p-1 border border-[#1F2023]">
              <TabsTrigger value="general" className="data-[state=active]:bg-[#3F4147] data-[state=active]:text-white">General</TabsTrigger>
              <TabsTrigger value="permissions" className="data-[state=active]:bg-[#3F4147] data-[state=active]:text-white">Permissions</TabsTrigger>
              <TabsTrigger value="logging" className="data-[state=active]:bg-[#3F4147] data-[state=active]:text-white">Logging</TabsTrigger>
            </TabsList>
            
            <div className="mt-6">
              <TabsContent value="general" className="space-y-6">
                <div className="bg-[#2B2D31] p-6 rounded-xl border border-[#1F2023]">
                  <h3 className="text-lg font-bold text-white mb-4">Bot Identity</h3>
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="prefix" className="text-gray-300">Command Prefix</Label>
                      <Input id="prefix" placeholder="!" defaultValue="/" className="bg-[#1E1F22] border-[#1F2023] text-white" />
                      <p className="text-xs text-gray-500">The character used to trigger text commands.</p>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="status" className="text-gray-300">Bot Status Message</Label>
                      <Input id="status" placeholder="Playing..." defaultValue="Watching over the server" className="bg-[#1E1F22] border-[#1F2023] text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-[#2B2D31] p-6 rounded-xl border border-[#1F2023]">
                   <h3 className="text-lg font-bold text-white mb-4">Sync Commands</h3>
                   <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-400">Force sync slash commands with Discord API.</p>
                      <Button variant="outline" className="border-[#3F4147] text-gray-300 hover:bg-[#3F4147] hover:text-white">
                         <RefreshCw className="w-4 h-4 mr-2" />
                         Sync Now
                      </Button>
                   </div>
                </div>
              </TabsContent>
              
              <TabsContent value="permissions">
                 <div className="bg-[#2B2D31] p-12 text-center rounded-xl border border-[#1F2023] text-gray-500">
                    Permissions configuration is managed via Discord roles.
                 </div>
              </TabsContent>
              
              <TabsContent value="logging">
                 <div className="bg-[#2B2D31] p-6 rounded-xl border border-[#1F2023]">
                    <h3 className="text-lg font-bold text-white mb-4">Log Channels</h3>
                    <div className="grid gap-4">
                      <div className="grid gap-2">
                        <Label className="text-gray-300">Moderation Logs Channel ID</Label>
                        <Input placeholder="123456789..." className="bg-[#1E1F22] border-[#1F2023] text-white" />
                      </div>
                    </div>
                 </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
