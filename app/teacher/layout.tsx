import TeacherWorkspaceShell from './components/TeacherWorkspaceShell'

export default function TeacherLayout({ children }: LayoutProps<'/teacher'>) {
  return <TeacherWorkspaceShell>{children}</TeacherWorkspaceShell>
}
