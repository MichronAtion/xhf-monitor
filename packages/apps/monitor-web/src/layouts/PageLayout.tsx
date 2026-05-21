const PageLayout = ({ children }: { children: React.ReactNode }) => {
  return <div style={{ padding: 16, overflow: 'auto', height: '100%' }}>{children}</div>;
};

export default PageLayout;