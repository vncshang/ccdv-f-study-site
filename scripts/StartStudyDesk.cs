using System;
using System.ComponentModel;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Reflection;
using System.Threading;
using System.Windows.Forms;

[assembly: AssemblyTitle("Start Study Desk")]
[assembly: AssemblyDescription("Opens the local Claude Study Desk website.")]
[assembly: AssemblyProduct("Claude Study Desk")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]

internal static class StartStudyDesk
{
    private const string Port = "4173";
    private const string Title = "Study Desk";
    private const string SiteMarker = "<title>Claude Study Desk</title>";

    [STAThread]
    private static int Main(string[] args)
    {
        bool startOnly = Array.IndexOf(args, "--start-only") >= 0;
        string folder = AppDomain.CurrentDomain.BaseDirectory;
        string serverScript = Path.Combine(folder, "scripts", "serve.mjs");
        var address = new Uri("http://127.0.0.1:" + Port + "/");

        try
        {
            if (!File.Exists(serverScript) || !File.Exists(Path.Combine(folder, "index.html")))
            {
                throw new InvalidOperationException("Keep Start Study Desk.exe inside the claude-foundations-study folder, then open it again.");
            }

            EnsureServer(address, folder, serverScript);
            if (!startOnly)
            {
                try
                {
                    Process.Start(new ProcessStartInfo(address.AbsoluteUri) { UseShellExecute = true });
                }
                catch (Win32Exception)
                {
                    throw new InvalidOperationException("Study Desk is running. Open " + address.AbsoluteUri + " in your browser.");
                }
            }

            return 0;
        }
        catch (Exception error)
        {
            if (startOnly)
            {
                Console.Error.WriteLine(error.Message);
            }
            else
            {
                MessageBox.Show(error.Message, Title, MessageBoxButtons.OK, MessageBoxIcon.Warning);
            }

            return 1;
        }
    }

    private static void EnsureServer(Uri address, string folder, string serverScript)
    {
        if (SiteIsReady(address))
        {
            return;
        }

        using (var startup = new Mutex(false, @"Local\ClaudeStudyDesk-" + Port))
        {
            bool acquired;
            try
            {
                acquired = startup.WaitOne(TimeSpan.FromSeconds(12));
            }
            catch (AbandonedMutexException)
            {
                acquired = true;
            }

            if (!acquired)
            {
                throw new InvalidOperationException("Study Desk is still starting. Try opening it again in a moment.");
            }

            try
            {
                if (!SiteIsReady(address))
                {
                    StartServer(address, folder, serverScript);
                }
            }
            finally
            {
                startup.ReleaseMutex();
            }
        }
    }

    private static void StartServer(Uri address, string folder, string serverScript)
    {
        var info = new ProcessStartInfo
        {
            FileName = FindNode(folder),
            Arguments = "\"" + serverScript + "\"",
            WorkingDirectory = folder,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        info.EnvironmentVariables["PORT"] = Port;
        info.EnvironmentVariables.Remove("NODE_OPTIONS");
        info.EnvironmentVariables.Remove("NODE_PATH");

        Process server;
        try
        {
            server = Process.Start(info);
        }
        catch (Win32Exception error)
        {
            if (error.NativeErrorCode != 2 && error.NativeErrorCode != 3)
            {
                throw;
            }

            throw new InvalidOperationException("Install Node.js 20 or later, then open Start Study Desk.exe again.");
        }

        using (server)
        {
            var timer = Stopwatch.StartNew();
            while (timer.Elapsed < TimeSpan.FromSeconds(8))
            {
                if (SiteIsReady(address))
                {
                    return;
                }

                if (server.HasExited)
                {
                    break;
                }

                Thread.Sleep(125);
            }
        }

        throw new InvalidOperationException("Study Desk could not start on port " + Port + ". Check whether another program is using that port, then try again.");
    }

    private static string FindNode(string folder)
    {
        string usualNode = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "nodejs", "node.exe");
        if (File.Exists(usualNode))
        {
            return usualNode;
        }

        string project = Path.GetFullPath(folder).TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar;
        string searchPath = Environment.GetEnvironmentVariable("PATH") ?? "";
        foreach (string entry in searchPath.Split(Path.PathSeparator))
        {
            string directory = entry.Trim().Trim('"');
            if (directory.Length < 3 || directory[1] != ':' || (directory[2] != '\\' && directory[2] != '/'))
            {
                continue;
            }

            string node = Path.GetFullPath(Path.Combine(directory, "node.exe"));
            if (!node.StartsWith(project, StringComparison.OrdinalIgnoreCase) && File.Exists(node))
            {
                return node;
            }
        }

        throw new InvalidOperationException("Install Node.js 20 or later, then open Start Study Desk.exe again.");
    }

    private static bool SiteIsReady(Uri address)
    {
        try
        {
            var request = WebRequest.CreateHttp(address);
            request.Proxy = null;
            request.AllowAutoRedirect = false;
            request.KeepAlive = false;
            request.Timeout = 700;
            request.ReadWriteTimeout = 700;

            using (var response = (HttpWebResponse)request.GetResponse())
            using (var reader = new StreamReader(response.GetResponseStream()))
            {
                if (response.StatusCode != HttpStatusCode.OK)
                {
                    return false;
                }

                var text = new char[1536];
                int length = reader.ReadBlock(text, 0, text.Length);
                return new string(text, 0, length).Contains(SiteMarker);
            }
        }
        catch (WebException)
        {
            return false;
        }
        catch (IOException)
        {
            return false;
        }
    }
}
