import { Table, type TableColumn } from '@repo/ui';

const people = [
  { id: 1, name: 'Ada Lovelace', role: 'Mathematician', born: 1815 },
  { id: 2, name: 'Alan Turing', role: 'Computer scientist', born: 1912 },
  { id: 3, name: 'Grace Hopper', role: 'Computer scientist', born: 1906 },
  { id: 4, name: 'Katherine Johnson', role: 'Mathematician', born: 1918 },
  { id: 5, name: 'Margaret Hamilton', role: 'Software engineer', born: 1936 },
  { id: 6, name: 'Barbara Liskov', role: 'Computer scientist', born: 1939 },
];

const columns: TableColumn<(typeof people)[number]>[] = [
  { key: 'name', title: 'Name', dataIndex: 'name', sortable: true },
  { key: 'role', title: 'Role', dataIndex: 'role', sortable: true },
  {
    key: 'born',
    title: 'Born',
    dataIndex: 'born',
    align: 'right',
    sortable: true,
  },
];

export default function TableDemo() {
  return (
    <div className="flex w-full flex-col gap-8">
      <Table
        caption="Sorting, selection and pages"
        columns={columns}
        data={people}
        rowKey={person => person.id}
        selection={{}}
        pagination={{ defaultPageSize: 3 }}
        bordered
      />
      <Table
        caption="Fixed header"
        columns={columns}
        data={people}
        rowKey={person => person.id}
        maxHeight={200}
        bordered
      />
    </div>
  );
}
