<?php
class DB{
    public function __construct($conn)
    {
        $this->db = $conn;
    }
    public function insert($data,$table){
        $keys=implode(",",array_keys($data));
        $new_vals=array();
        $vals_arr=array_values($data);
        foreach ($vals_arr as $val) {
            array_push($new_vals,str_replace("'","",addslashes($val)));
        }
        $vals=implode("','",$new_vals);
        $query="INSERT INTO $table($keys) VALUES('$vals')";        
        return $this->db->query($query);
    }
    public function update($data,$table,$where){
        $strArr=array();
        foreach($data as $key=>$val){
            array_push($strArr,"$key='".str_replace("'","",addslashes($val))."'");
        }
        $str=implode(",",$strArr);
        $query="UPDATE $table SET $str $where";
        return $this->db->query($query);
    }

    public function get($table,$columns='*',$where=''){
        $data=array();
        $sql="SELECT $columns FROM $table $where";
        $res=$this->db->query($sql);
        while($obj=$res->fetch_object()){
            array_push($data,$obj);
        }
        return $data;
    }

    public function get_rows($sql=''){
        $data=array();
        $res=$this->db->query($sql);
        while($obj=$res->fetch_object()){
            array_push($data,$obj);
        }
        return $data;
    }

    public function get_row($table='',$where='',$columns='*'){
        $obj=null;
        $sql="SELECT $columns FROM $table $where";
        $res=$this->db->query($sql);
        if($res->num_rows > 0){
            $obj=$res->fetch_object();
        }
        return $obj;
    }

    public function delete($table='',$where=''){
        $sql="DELETE FROM $table $where";
        return $this->db->query($sql);
    }
}

?>